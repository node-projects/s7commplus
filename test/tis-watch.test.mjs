import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusTisWatchRequest, S7CommPlusTisResultModel, S7CommPlusTisWatchPointModel, S7CommPlusTisValueModel, S7CommPlusTisValueResult } from '../dist/index.js';
import { S7CommPlusTisResultParser } from '../dist/internal/tis-result-parser.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';
import { Writer, ValueBlob } from '../dist/index.js';
test('TIS parser offset boundaries and Int32 overflow match actual C#', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'tisWatchParserOffset');
  assert.equal(cases.length, 33);
  for (const vector of cases) {
    const model = new S7CommPlusTisResultModel(), point = new S7CommPlusTisWatchPointModel();
    point.rloOffset = vector.field === 'rlo' ? vector.offset : -1;
    point.values.push(Object.assign(new S7CommPlusTisValueModel(), { dataType: 'DInt', byteLength: 4,
      valueOffset: vector.field === 'value' ? vector.offset : -1, validCountOffset: vector.field === 'count' ? vector.offset : -1 }));
    model.watchPoints.push(point);
    const parse = () => S7CommPlusTisResultParser.parse(Buffer.from([128, 1, 2, 3, 4, 5, 6, 7]), model)[0];
    if (vector.failed) assert.throws(parse, RangeError, JSON.stringify(vector));
    else {
      const result = parse(), value = result.values[0];
      assert.deepEqual({ rlo: result.rlo, rawRloWord: result.rawRloWord, executionCount: result.executionCount,
        raw: value.rawValue.toString('hex'), validCount: value.validCount, display: value.displayValue }, vector.output, JSON.stringify(vector));
    }
  }
});
test('TIS display matches C# ordinal type comparisons and timestamp/integer boundaries', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'tisWatchDisplay');
  assert.equal(cases.length, 96);
  for (const vector of cases) {
    const value = new S7CommPlusTisValueResult(null, null, null, vector.type, Buffer.from(vector.hex, 'hex'), null, null, null);
    assert.equal(value.displayValue, vector.display, JSON.stringify(vector));
  }
});
test('watch job and subscription request bytes match C#', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => ['tisWatchCreate', 'tisWatchSubscription'].includes(v.kind));
  assert.equal(cases.length, 2); let hex, disconnections = 0;
  const service = new S7CommPlusTisWatchSubscriptionService({ sessionId: 1, sessionId2: 0x12345678,
    async sendFunctionAndWait(request) { const writer = new Writer(); request.serialize(writer); hex = writer.build().toString('hex'); return 17; },
    async disconnectTransport() { disconnections++; } });
  for (const v of cases) {
    let result;
    if (v.kind === 'tisWatchCreate') {
      const request = Object.assign(new S7CommPlusTisWatchRequest(), { requestBlob: Buffer.from([1, 2]), triggerBlob: Buffer.from([3]), jobName: 'Watch測試' });
      const output = await service.create(request); result = output.result; assert.equal(output.subscriptionObjectId, v.id); assert.equal(request.lastLifecycleStage, v.stage);
    } else result = await service.createSubscription('Watch測試', { jobObjectId: 100 });
    assert.equal(result, v.result); assert.equal(hex, v.hex); assert.equal(disconnections, v.disconnections);
  }
});
test('watch creation failure deletes both objects without disabling; polling uses cloned models and fallback', async () => {
  for (const failEnable of [false, true]) {
    const deleted = [], service = new S7CommPlusTisWatchSubscriptionService({ sessionId: 1, sessionId2: 2,
      async deleteObject(id) { deleted.push(id); return 0; } });
    const request = Object.assign(new S7CommPlusTisWatchRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]) });
    const point = Object.assign(new S7CommPlusTisWatchPointModel(), { rloOffset: 0 }); request.resultModel.watchPoints.push(point);
    let creates = 0, credits = 0, fallbacks = 0;
    service.requests.createObject = async () => ({ result: 0, response: { returnValue: 0n, objectIds: creates++ ? [200, 201] : [100] } });
    service.requests.setMultiVariablesRaw = async () => failEnable ? 77 : 0;
    service.requests.setVariable = async () => { credits++; return 0; };
    const created = await service.create(request);
    if (failEnable) { assert.equal(created.result, 77); assert.deepEqual(deleted, [200, 100]); assert.equal(credits, 0); continue; }
    point.rloOffset = -1;
    service.requests.waitNotification = async () => ({ result: 9, notification: null });
    service.requests.getVariable = async () => ({ result: 8, value: null });
    service.requests.getVarSubstreamed = async () => { fallbacks++; return { result: 0, value: new ValueBlob(0, Buffer.from([128, 0, 0, 3])) }; };
    const result = await service.waitForNotifications(200, 1);
    assert.equal(result.result, 0); assert.equal(fallbacks, 1); assert.equal(credits, 1);
    assert.equal(result.notifications[0].watchPoints[0].rlo, true); assert.equal(result.notifications[0].watchPoints[0].executionCount, 3);
    assert.equal(service.lastDiagnostic, 'poll returned 4 result bytes');
    await service.delete(200); assert.deepEqual(deleted, [200, 100]); assert.equal(credits, 2);
  }
});
test('TIS watch result decoding and display match C# across datatypes and truncated payloads', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tisWatchResult');
  assert.equal(vectors.length, 216);
  for (const v of vectors) {
    const model = new S7CommPlusTisResultModel(), point = Object.assign(new S7CommPlusTisWatchPointModel(), { networkId: 'N', uid: 'U', pin: 'P', rloOffset: 0 });
    point.values.push(Object.assign(new S7CommPlusTisValueModel(), { networkId: 'N', uid: 'V', pin: 'X', valueOffset: 4, byteLength: 8,
      dataType: v.type, validityOffset: 1, validCountOffset: 2, invertBool: v.invert })); model.watchPoints.push(point);
    const result = S7CommPlusTisResultParser.parse(Buffer.alloc(v.length, 255), model)[0], value = result.values[0];
    assert.deepEqual({ rlo: result.rlo, rawRloWord: result.rawRloWord, executionCount: result.executionCount, raw: value.rawValue.toString('hex'),
      boolValue: value.boolValue, validity: value.validity, validCount: value.validCount, display: value.displayValue },
      { rlo: v.rlo, rawRloWord: v.rawRloWord, executionCount: v.executionCount, raw: v.raw, boolValue: v.boolValue, validity: v.validity, validCount: v.validCount, display: v.display }, JSON.stringify(v));
  }
});
test('watch request clone isolates buffers and nested result models', () => {
  const request = new S7CommPlusTisWatchRequest(); request.requestBlob = Buffer.from([1]); request.triggerBlob = Buffer.from([2]);
  const point = new S7CommPlusTisWatchPointModel(); point.values.push(new S7CommPlusTisValueModel()); request.resultModel.watchPoints.push(point);
  const cloned = request.clone(); cloned.validate(); request.requestBlob[0] = 9; point.values[0].valueOffset = 3;
  assert.equal(cloned.requestBlob[0], 1); assert.equal(cloned.resultModel.watchPoints[0].values[0].valueOffset, -1);
  assert.throws(() => new S7CommPlusTisWatchRequest().validate(), /required/);
});
