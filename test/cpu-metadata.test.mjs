import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusMetadataService as Service, S7CommPlusCpuMemoryArea as Area, ValueLReal, ValueDInt, ValueStruct, ValueTimespan, ValueBool, Ids } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { ValueUSIntArray, ValueWString, ValueWStringArray, ValueBlob } from '../dist/index.js';
import { PObject, ValueUInt, S7CommPlusBlockType } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('CPU conversion, state mapping and memory metrics match C# including overflow and rounding', () => {
  for (const v of vectors.filter(v => v.kind === 'cpuConversion')) {
    const call = () => Service[v.method[0].toLowerCase() + v.method.slice(1)](new ValueLReal(Number(v.raw)));
    if (v.error) { assert.throws(call, error => error instanceof RangeError && error.name === v.error && error.message === v.message, `${v.method}/${v.raw}`); continue; }
    const actual = call();
    if (!v.success) assert.equal(actual, null);
    else if (v.method === 'TryGetMilliseconds') assert.equal(actual, Number(v.result));
    else assert.equal(String(actual), v.result);
  }
  for (const v of vectors.filter(v => v.kind === 'cpuStateMap')) assert.equal(Service.mapCpuOperatingState(v.raw), v.mapped);
  for (const v of vectors.filter(v => v.kind === 'cpuMemoryArea')) {
    const area = new Area(null, null, BigInt(v.total), BigInt(v.used));
    assert.equal(String(area.totalBytes), v.totalBytes); assert.equal(String(area.usedBytes), v.usedBytes);
    assert.equal(String(area.freeBytes), v.freeBytes); assert.equal(area.usedPercent, v.UsedPercent); assert.equal(area.freePercent, v.FreePercent);
  }
  assert.equal(Service.tryGetMilliseconds(new ValueDInt(1500)), 1.5);
  assert.equal(Service.tryGetMilliseconds(new ValueTimespan(1500000n)), 1.5);
  assert.equal(Service.tryGetInt32(new ValueBool(true)), null);
});
function sessionService(replies) {
  const service = new Service({}), calls = [];
  service.runGetVarSubstreamedRequest = async (...args) => { calls.push(args); assert.ok(replies.length); return replies.shift(); };
  return { service, calls };
}
const ok = value => ({ result: 0, value });
const failure = result => ({ result, value: null });
test('block metadata type mapping matches C# and browse preserves filtering, order and low relation-id number', async () => {
  for (const v of vectors.filter(v => v.kind === 'blockTypeMap')) assert.equal(Service.getBlockTypeFromClassId(v.raw), v.mapped);
  const service = new Service({});
  const program = new PObject(1, Ids.PLCProgram_Class_Rid);
  const classes = [Ids.DB_Class_Rid, Ids.FB_Class_Rid, Ids.FC_Class_Rid, Ids.OB_Class_Rid, 2637, ...Array.from({ length: 20 }, (_, i) => 2639 + i), 8440];
  classes.push(Ids.UDT_Class_Rid, Ids.TechnologyObjectDB_Class_Rid);
  for (const [i, id] of [...classes, 2638, 99999].entries()) {
    const object = new PObject(0x8a0eff00 + i, id);
    if (i < classes.length) {
      object.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(`Block ${i}`));
      object.addAttribute(Ids.Block_BlockLanguage, new ValueUInt(i === 0 ? 65535 : 4));
    }
    program.addObject(object);
  }
  service.requests.sendExplore = async request => {
    assert.equal(request.exploreId, Ids.NativeObjects_thePLCProgram_Rid);
    assert.equal(request.exploreChildsRecursive, 1); assert.equal(request.exploreParents, 0);
    assert.deepEqual(request.addressList, [Ids.ObjectVariableTypeName, Ids.Block_BlockNumber, Ids.Block_BlockLanguage]);
    return { result: 0, response: { objects: [new PObject(), program] } };
  };
  const response = await service.browseBlocks();
  assert.equal(response.result, 0); assert.equal(response.exploreData.length, classes.length);
  assert.equal(response.exploreData[0].type, S7CommPlusBlockType.DB);
  assert.equal(response.exploreData[0].language, 65535);
  for (const [i, block] of response.exploreData.entries()) {
    assert.equal(block.name, `Block ${i}`); assert.equal(block.number, 0xff00 + i); assert.equal(block.typeInfoRelationId, 0);
  }
  service.requests.sendExplore = async () => ({ result: 42, response: null });
  assert.deepEqual(await service.browseBlocks(), { result: 42, exploreData: [] });
  service.requests.sendExplore = async () => ({ result: 0, response: { objects: [] } });
  await assert.rejects(service.browseBlocks(), /program object/);
});
test('CPU identity preserves four-part versions, trims padded ASCII fields and reads optional project name', async () => {
  const data = Buffer.alloc(51, 32);
  data[8] = 0xff; data[28] = 0x80; data.set([1, 2, 255, 0], 47);
  const replies = () => [ok(new ValueBlob(0, data)), ok(new ValueWString('CPU Grüße')),
    ok(new ValueUSIntArray([20, 1, 0, 123, 2, 3, 4, 5])), ok(new ValueWStringArray(['v1', 'v2', 'Project']))];
  const fixture = sessionService(replies());
  const { result, cpuInfo } = await fixture.service.getCpuInfo();
  assert.equal(result, 0); assert.equal(cpuInfo.plcName, 'CPU Grüße'); assert.equal(cpuInfo.projectName, 'Project');
  assert.equal(cpuInfo.versionTia.toString(), '20.1.0.123'); assert.equal(cpuInfo.version2.toString(), '2.3.4.5');
  assert.equal(cpuInfo.cpuFirmware.toString(), '1.2.255.0');
  assert.equal(cpuInfo.cpuMlfb, '?'); assert.equal(cpuInfo.cpuSerial, '?');
  assert.deepEqual(fixture.calls, [[Ids.NativeObjects_theCPUProxy_Rid, 3753], [Ids.NativeObjects_theCPUCommon_Rid, 233],
    [Ids.NativeObjects_theASRoot_Rid, 2459], [Ids.ReleaseMngmtRoot_Rid, 8342]]);
  for (let i = 0; i < 4; i++) {
    const responses = replies(); responses[i] = failure(100 + i);
    const failed = sessionService(responses);
    assert.deepEqual(await failed.service.getCpuInfo(), { result: 100 + i, cpuInfo: null });
    assert.equal(failed.calls.length, i + 1);
  }
  for (const value of [null, new ValueWString('unexpected'), new ValueWStringArray([]), new ValueWStringArray(['1', '2'])])
    assert.equal(Service.getOptionalCpuProjectName(value), null);
  assert.equal(Service.getOptionalCpuProjectName(new ValueWStringArray(['1', '2', ''])), '');
});
test('CPU identity rejects truncated records and unexpected protocol types', async () => {
  for (const replies of [[ok(new ValueBlob(0, Buffer.alloc(50)))], [ok(new ValueDInt(1))],
    [ok(new ValueBlob(0, Buffer.alloc(51))), ok(new ValueWString('cpu')), ok(new ValueUSIntArray([1, 2]))]]) {
    assert.deepEqual(await sessionService(replies).service.getCpuInfo(), { result: S7Consts.errIsoInvalidPDU8, cpuInfo: null });
  }
});
test('plaintext identity skips reset-prone requests and permits unavailable names', async () => {
  const { service, calls } = sessionService([ok(new ValueBlob(0, Buffer.alloc(51))), failure(88)]);
  service.session.isPlaintextSession = true;
  const { result, cpuInfo } = await service.getCpuInfo();
  assert.equal(result, 0);
  assert.equal(cpuInfo.plcName, null);
  assert.equal(cpuInfo.versionTia, null);
  assert.equal(calls.length, 2);
});
test('CPU state reads display state first, falls back and ignores optional switch errors', async () => {
  const structure = new ValueStruct(1); structure.addStructElement(Ids.AS_DIS_OperatingState, new ValueDInt(8));
  let fixture = sessionService([ok(structure), ok(new ValueDInt(2))]);
  let response = await fixture.service.getCpuState();
  assert.equal(response.cpuState.isRun, true); assert.equal(response.cpuState.stateSwitch, 'Run'); assert.equal(fixture.calls.length, 2);
  fixture = sessionService([ok(new ValueStruct(1)), ok(new ValueDInt(3)), failure(123)]);
  response = await fixture.service.getCpuState();
  assert.equal(response.cpuState.isStop, true); assert.equal(response.cpuState.rawStateSwitch, null);
  assert.equal(fixture.calls[1][1], Ids.CPUCommon_OperatingState);
  fixture = sessionService([failure(1), failure(2)]);
  assert.deepEqual(await fixture.service.getCpuState(), { result: 2, cpuState: null });
});
test('CPU cycle reads optional settings before required counters and short circuits required failures', async () => {
  let fixture = sessionService([failure(1), ok(new ValueDInt(10000)), ok(new ValueDInt(1200)), ok(new ValueLReal(1.5)), ok(new ValueTimespan(2000000n))]);
  const response = await fixture.service.getCpuCycleTime();
  assert.equal(response.result, 0);
  assert.deepEqual({ ...response.cycleTime }, { configuredMinimumMilliseconds: null, configuredMaximumMilliseconds: 10, shortestMilliseconds: 1.2, currentMilliseconds: 1.5, longestMilliseconds: 2 });
  fixture = sessionService([failure(1), failure(2), ok(new ValueBool(true))]);
  assert.equal((await fixture.service.getCpuCycleTime()).result, S7Consts.errIsoInvalidPDU); assert.equal(fixture.calls.length, 3);
});
test('CPU memory returns available areas despite errors and preserves the first error when all fail', async () => {
  let fixture = sessionService([failure(7), failure(8), ok(new ValueDInt(100)), ok(new ValueDInt(150)), ...Array.from({ length: 6 }, () => failure(9))]);
  const response = await fixture.service.getCpuMemoryUsage();
  assert.equal(response.result, 0); assert.equal(response.memoryUsage.areas.length, 1);
  assert.equal(response.memoryUsage.areas[0].key, 'work'); assert.equal(response.memoryUsage.areas[0].freeBytes, 0n); assert.equal(fixture.calls.length, 10);
  fixture = sessionService(Array.from({ length: 10 }, (_, i) => failure(i + 10)));
  assert.deepEqual(await fixture.service.getCpuMemoryUsage(), { result: 10, memoryUsage: null });
});
