import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { Reader, Ids, PObject, ValueBlob, ValueBlobArray, S7CommPlusMetadataService,
  S7CommPlusTextListService, S7CommPlusAlarmHmiInfo,
  S7CommPlusAlarmAssociatedValue, S7CommPlusAlarmAssociatedValues } from '../dist/index.js';
import { scheduleOperationDeadline } from '../dist/internal/operation-deadline.js';
import { S7CommPlusConfiguredAlarmInfo } from '../dist/alarming/configured-alarm-info.js';
const focused = new URL('./implementation-batch-vectors.json', import.meta.url);
const vectors = JSON.parse(readFileSync(existsSync(focused) ? focused : new URL('./parity-vectors.json', import.meta.url)));
const cases = kind => vectors.filter(v => v.kind === kind);
const normalize = value => value?.replaceAll('\r\n', '\n') ?? null;

test('batched configured alarm and HMI stream fixes preserve C# short-read consumption and output', () => {
  const rows = cases('completionStream'); assert.ok(rows.length > 40);
  for (const v of rows) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    const info = v.operation === 'hmi' ? new S7CommPlusAlarmHmiInfo() : new S7CommPlusConfiguredAlarmInfo();
    let consumed = null, diagnostic = null, errorType = null;
    try { consumed = info.deserialize(reader); diagnostic = normalize(info.toString()); } catch (error) { errorType = error.name; }
    assert.deepEqual({ consumed, position: reader.offset, diagnostic, errorType },
      { consumed: v.consumed, position: v.position, diagnostic: v.diagnostic, errorType: v.errorType }, v.operation + ':' + v.hex);
  }
});
test('associated values skip unknown/null payloads and retain C# supported byte/string failures', () => {
  const rows = cases('completionAssociated'); assert.equal(rows.length, 7);
  for (const v of rows) {
    const blobs = v.mode === 'packedNull' ? [new ValueBlob(0, []), new ValueBlob(0, null)] :
      [new ValueBlob(v.mode === 'unknownNull' ? Ids.AS_CGS_AssociatedValues : v.mode === 'untaggedNull' ? 0 :
        v.mode.startsWith('byte') ? Ids.TI_BYTE : Ids.TI_STRING_START + 8,
      v.mode === 'byteEmpty' ? [] : v.mode === 'stringShort' ? [8] : null)];
    let diagnostic = null, errorType = null;
    try { diagnostic = normalize(S7CommPlusAlarmAssociatedValues.fromValueBlob(new ValueBlobArray(blobs)).toString()); }
    catch (error) { errorType = error.name; }
    assert.deepEqual({ diagnostic, errorType }, { diagnostic: v.diagnostic, errorType: v.errorType }, v.mode);
  }
});
test('associated REAL diagnostics use the shared C# general numeric formatter', () => {
  const rows = cases('completionRealDiagnostic'); assert.equal(rows.length, 6);
  for (const v of rows) {
    const bytes = Buffer.from(v.bits, 'hex'), value = new S7CommPlusAlarmAssociatedValue(Ids.TI_LREAL);
    value.setReal(bytes.readDoubleBE()); assert.equal(value.toString(), v.diagnostic, v.bits);
  }
});
test('metadata scalar null and empty blob helpers match the production C# methods', () => {
  const rows = cases('completionBlob'); assert.equal(rows.length, 4);
  for (const v of rows) {
    const blob = new ValueBlob(0, v.empty ? [] : null);
    const result = v.operation === 'DecompressBlob' ? S7CommPlusMetadataService.decompressBlob(blob)
      : S7CommPlusMetadataService.getFirstBlobBytes(blob).toString('hex');
    assert.equal(result, v.result);
  }
});
test('structure acquisition retains C# null handling and reports unavailable metadata on empty results', async () => {
  const rows = cases('completionStructure'); assert.equal(rows.length, 8);
  for (const v of rows) {
    const root = new PObject(1, 1), child = new PObject(2, 2), grandchild = new PObject(3, 3);
    root.addObject(child); child.addObject(grandchild);
    let objects = [root];
    switch (v.mode) {
      case 'nullObjects': objects = null; break;
      case 'emptyObjects': objects = []; break;
      case 'nullRoot': objects[0] = null; break;
      case 'nullChildren': root.objects = null; break;
      case 'emptyChildren': root.objects.clear(); break;
      case 'emptyGrandchildren': child.objects.clear(); break;
      case 'nullAttributes': grandchild.attributes = null; break;
    }
    const service = new S7CommPlusMetadataService({});
    service.requests.sendExplore = async () => ({ result: 0, response: { objects } });
    let result = null, errorType = null, parameter = null;
    try { result = (await service.getPlcStructureXml()).result; }
    catch (error) { errorType = error.name; parameter = error.paramName ?? null; }
    assert.deepEqual({ result, errorType, parameter }, { result: v.result, errorType: v.errorType, parameter: v.parameter }, v.mode);
  }
});
test('text-library acquisition validates payloads before dereferencing offset entries', async () => {
  const rows = cases('completionLibrary'); assert.equal(rows.length, 4);
  for (const v of rows) {
    const library = new PObject(1, Ids.TextLibraryClassRID);
    library.addAttribute(Ids.TextLibraryOffsetArea, new ValueBlobArray(v.mode === 'nullOffsets' ? null : v.mode === 'shortOffsets' ? [] : [null, null]));
    library.addAttribute(Ids.TextLibraryStringArea, new ValueBlob(0, null));
    const service = new S7CommPlusTextListService({}, {});
    service.requests.explore = async () => ({ result: 0, response: { objects: v.mode === 'nullObjects' ? null : [library] } });
    let result = null, errorType = null;
    try { result = (await service.getTextLists([1031])).result; } catch (error) { errorType = error.name; }
    assert.deepEqual({ result, errorType }, { result: v.result, errorType: v.errorType }, v.mode);
  }
});
test('valid C# doubled connection budgets use segmented, cancelable Node deadlines', t => {
  const rows = cases('completionDeadline'); assert.equal(rows.length, 3);
  let now = 0, timer;
  t.mock.method(performance, 'now', () => now);
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => { timer = { callback, delay }; return timer; });
  t.mock.method(globalThis, 'clearTimeout', current => { if (timer === current) timer = undefined; });
  for (const v of rows) {
    now = 0; let result = null;
    const cancel = scheduleOperationDeadline(() => { result = 7; }, v.budget);
    assert.equal(timer.delay, Math.min(v.budget, 0x7fffffff));
    while (result === null) { const current = timer; now += current.delay; current.callback(); }
    assert.equal(now, v.budget); assert.equal(result, v.result); cancel();
    const stop = scheduleOperationDeadline(() => assert.fail('Canceled deadline fired'), v.budget);
    const current = timer; stop(); assert.equal(timer, undefined); now += current.delay; current.callback();
  }
});
