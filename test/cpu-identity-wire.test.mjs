import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, S7CommPlusMetadataService as Service, PObject, ValueWString, ValueWStringArray, ValueStruct, ValueDInt } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('CPU identity decoding retains C# request/reply bytes, field boundaries, ASCII and exact failures', async () => {
  const cases = vectors.filter(v => v.kind === 'cpuIdentityWire'); assert.equal(cases.length, 346);
  for (const v of cases) {
    const label = `${v.mode}/${v.argument}`;
    const calls = [], requests = []; let index = 0;
    const session = { sessionId: 1, checkResponse: () => 0, receivedPdu: new Reader(Buffer.alloc(0)), async sendFunctionAndWait(request) {
      const output = new Writer(); request.serialize(output); calls.push('send:' + output.build().toString('hex'));
      requests.push({ objectId: request.inObjectId, address: request.address });
      const reply = v.replies[index++]; assert.ok(reply, label);
      if (reply.hex !== null) session.receivedPdu = new Reader(Buffer.from(reply.hex, 'hex'));
      return reply.result;
    } };
    const service = new Service(session); let result = null, cpuInfo = null, failure;
    try { const reply = await service.getCpuInfo(); result = reply.result; cpuInfo = reply.cpuInfo; }
    catch (error) { failure = error; }
    assert.deepEqual({ result, errorType: failure?.name ?? null, message: failure?.message ?? null, requests, calls,
      cpuInfo: cpuInfo === null ? null : { plcName: cpuInfo.plcName, projectName: cpuInfo.projectName,
        versionTia: cpuInfo.versionTia.toString(), version2: cpuInfo.version2.toString(), cpuMlfb: cpuInfo.cpuMlfb,
        cpuSerial: cpuInfo.cpuSerial, cpuFirmware: cpuInfo.cpuFirmware.toString() } },
      { result: v.result, errorType: v.errorType, message: v.message, requests: v.requests, calls: v.calls, cpuInfo: v.cpuInfo }, label);
    assert.equal(index, v.replies.length, label);
  }
});

test('metadata FindObject retains C# depth-first order, null collections, object identity and predicate failures', () => {
  const cases = vectors.filter(v => v.kind === 'metadataFindObject'); assert.equal(cases.length, 8);
  for (const v of cases) {
    const objects = [];
    function build(tree) {
      const object = new PObject(tree.relationId, tree.classId); objects.push(object);
      for (const child of tree.children) object.addObject(build(child)); return object;
    }
    const input = v.input?.map(build) ?? null, visited = [], providedError = new Error('predicate failure');
    providedError.name = 'InvalidOperationException';
    let found = null, failure;
    try { found = Service.findObject(input, object => {
      visited.push(object.relationId);
      if (v.mode === 'predicateFailure' && object.relationId === 2) throw providedError;
      return v.targets.includes(object.relationId);
    }); } catch (error) { failure = error; }
    assert.deepEqual({ visited, found: found?.relationId ?? null, retainedReference: found === null || objects.includes(found),
      errorType: failure?.name ?? null, message: failure?.message ?? null, retainedError: failure === undefined || failure === providedError },
      { visited: v.visited, found: v.found, retainedReference: v.retainedReference,
        errorType: v.errorType, message: v.message, retainedError: v.retainedError }, v.mode);
  }
});

test('optional CPU project names retain C# null-array, absent, null-name and extra-field behavior', () => {
  const cases = vectors.filter(v => v.kind === 'cpuProjectName'); assert.equal(cases.length, 7);
  for (const v of cases) {
    const value = v.mode === 'null' ? null : v.mode === 'scalar' ? new ValueWString('scalar') : new ValueWStringArray(v.input);
    assert.equal(Service.getOptionalCpuProjectName(value), v.result, v.mode);
  }
});

test('metadata struct helper reads C# dictionary entries including packed structures and unsigned IDs', () => {
  const cases = vectors.filter(v => v.kind === 'metadataStructElement'); assert.equal(cases.length, 7);
  for (const v of cases) {
    const provided = v.mode === 'nullElement' ? null : new ValueDInt(8);
    const structure = new ValueStruct(v.mode === 'packed' ? 0x02000043 : 1);
    if (v.mode !== 'missing') structure.addStructElement(v.elementId >>> 0, provided);
    const input = v.mode === 'null' ? null : v.mode === 'scalar' ? new ValueDInt(8) : structure;
    const output = { value: new ValueDInt(99) };
    assert.equal(Service.tryGetStructElement(input, v.elementId, output), v.success, v.mode);
    assert.equal(output.value === null, v.isNull, v.mode);
    assert.equal(output.value === null || output.value === provided, v.retainedElement, v.mode);
  }
  const structure = new ValueStruct(1), providedError = new Error('lookup failed');
  structure.getStructElement = () => { throw providedError; };
  // The production C# lookup is nonvirtual; a shadow method cannot replace it.
  assert.equal(Service.tryGetStructElement(structure, 1), null);
});
