import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { S7CommPlusTisResultParser } from '../dist/internal/tis-result-parser.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';
import { emptyByteArray } from '../dist/internal/empty-byte-array.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_TIS_MODEL_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const cases = kind => vectors.filter(vector => vector.kind === kind);
const fault = error => ({ type: error.name, message: error.message, parameter: error.paramName ?? null });
function run(action) { try { action(); return null; } catch (error) { return fault(error); } }
const blob = mode => mode === 0 ? null : mode === 1 ? Buffer.alloc(0) : Buffer.from([1, 2]);
const pointOutput = point => ({ networkId: point.networkId, uid: point.uid, pin: point.pin, rlo: point.rlo,
  rawRloWord: point.rawRloWord, executionCount: point.executionCount, values: point.values.map(value => ({
    networkId: value.networkId, uid: value.uid, pin: value.pin, dataType: value.dataType,
    raw: value.rawValue.toString('hex'), boolValue: value.boolValue, validity: value.validity,
    validCount: value.validCount, display: value.displayValue })) });

test('TIS request validation preserves C# null/empty ordering and exact argument faults', () => {
  const all = cases('tisModelValidation'); assert.equal(all.length, 36);
  for (const vector of all) {
    const request = vector.trace ? new driver.S7CommPlusTisTraceRequest() : new driver.S7CommPlusTisWatchRequest();
    Object.assign(request, { requestBlob: blob(vector.request), triggerBlob: blob(vector.trigger), interpretationBlob: blob(vector.interpretation) });
    assert.deepEqual(run(() => request.validate()), vector.error, JSON.stringify(vector));
  }
});

test('TIS notification event arguments preserve the named C# null argument fault', () => {
  const all = cases('tisModelEventArgument'); assert.equal(all.length, 2);
  for (const vector of all) {
    const Args = vector.trace ? driver.S7CommPlusTisTraceNotificationEventArgs : driver.S7CommPlusTisWatchNotificationEventArgs;
    assert.deepEqual(run(() => new Args(null)), vector.error);
  }
});

test('TIS defaults, clone buffers, and notification ownership match C# reference identities', () => {
  const all = cases('tisModelOwnership'); assert.equal(all.length, 1);
  const trace = new driver.S7CommPlusTisTraceRequest(), watch = new driver.S7CommPlusTisWatchRequest();
  const traceClone = trace.clone(), watchClone = watch.clone(), bytes = Buffer.from([1, 2]), points = [], values = [];
  const traceNotification = new driver.S7CommPlusTisTraceNotification(0n, 0, 0, null, null, null, null);
  const watchNotification = new driver.S7CommPlusTisWatchNotification(0n, 0, 0, null, null, null, null);
  const point = new driver.S7CommPlusTisWatchPointResult(null, null, null, null, 0, 0, null);
  const value = new driver.S7CommPlusTisValueResult(null, null, null, null, null, null, null, null);
  const populatedTrace = new driver.S7CommPlusTisTraceNotification(0n, 0, 0, null, null, bytes, bytes);
  const populatedWatch = new driver.S7CommPlusTisWatchNotification(0n, 0, 0, null, null, bytes, points);
  const populatedPoint = new driver.S7CommPlusTisWatchPointResult(null, null, null, null, 0, 0, values);
  const populatedValue = new driver.S7CommPlusTisValueResult(null, null, null, null, bytes, null, null, null);
  assert.deepEqual({
    requestDefaultsShareBytes: trace.requestBlob === watch.requestBlob && trace.requestBlob === trace.triggerBlob
      && trace.requestBlob === trace.interpretationBlob && trace.requestBlob === watch.triggerBlob
      && trace.requestBlob === new driver.S7CommPlusTisWatchValueSpec().dataAddressBlob,
    requestCloneCopiesEmptyBytes: trace.requestBlob !== traceClone.requestBlob && traceClone.requestBlob !== traceClone.triggerBlob
      && watch.requestBlob !== watchClone.requestBlob && watchClone.requestBlob !== watchClone.triggerBlob,
    notificationDefaultsShareBytes: traceNotification.rawResult === trace.requestBlob && traceNotification.rawLargeBuffer === trace.requestBlob
      && watchNotification.rawResult === trace.requestBlob && value.rawValue === trace.requestBlob,
    notificationRetainsBytes: populatedTrace.rawResult === bytes && populatedTrace.rawLargeBuffer === bytes
      && populatedWatch.rawResult === bytes && populatedValue.rawValue === bytes,
    notificationRetainsLists: populatedWatch.watchPoints === points && populatedPoint.values === values,
    emptyPointListsShared: watchNotification.watchPoints === new driver.S7CommPlusTisWatchNotification(0n, 0, 0, null, null, null, null).watchPoints,
    emptyValueListsShared: point.values === new driver.S7CommPlusTisWatchPointResult(null, null, null, null, 0, 0, null).values,
    mutableModelListsIndependent: watch.resultModel.watchPoints !== watchClone.resultModel.watchPoints
      && new driver.S7CommPlusTisWatchPointModel().values !== new driver.S7CommPlusTisWatchPointModel().values,
  }, all[0].checks);
  bytes[0] = 99; points.push(point); values.push(value);
  assert.equal(populatedTrace.rawResult[0], 99); assert.equal(populatedValue.rawValue[0], 99);
  assert.equal(populatedWatch.watchPoints[0], point); assert.equal(populatedPoint.values[0], value);
});

test('TIS nested clone and parser failures retain exact C# null dereference faults', () => {
  const all = cases('tisModelNullChild'); assert.equal(all.length, 4);
  for (const vector of all) {
    const model = new driver.S7CommPlusTisResultModel(), point = new driver.S7CommPlusTisWatchPointModel();
    if (vector.target === 'result' || vector.target === 'request') model.watchPoints.push(null);
    else { point.values.push(null); model.watchPoints.push(point); }
    const error = run(() => {
      if (vector.target === 'result') model.clone();
      else if (vector.target === 'point') point.clone();
      else if (vector.target === 'request') Object.assign(new driver.S7CommPlusTisWatchRequest(), { resultModel: model }).clone();
      else S7CommPlusTisResultParser.parse(Buffer.alloc(0), model);
    });
    assert.deepEqual(error, vector.error, vector.target);
  }
});

test('TIS parsing matches C# exact results and faults for truncated data and unchecked Int32 offsets', () => {
  const all = cases('tisModelParser'); assert.equal(all.length, 468);
  for (const vector of all) {
    const model = new driver.S7CommPlusTisResultModel();
    const point = Object.assign(new driver.S7CommPlusTisWatchPointModel(), { networkId: null, uid: 'U', pin: 'P', rloOffset: vector.field === 'rlo' ? vector.offset : 0 });
    point.values.push(Object.assign(new driver.S7CommPlusTisValueModel(), { networkId: 'N', uid: null, pin: null, dataType: 'Bool', byteLength: vector.length,
      valueOffset: vector.field === 'value' ? vector.offset : 0, validityOffset: 1, validCountOffset: vector.field === 'count' ? vector.offset : 2, invertBool: true }));
    model.watchPoints.push(point); const bytes = Buffer.from([128, 1, 2, 3, 4, 5, 6, 7]).subarray(0, vector.payloadLength);
    let output = null; const error = run(() => { output = S7CommPlusTisResultParser.parse(bytes, model).map(pointOutput); });
    assert.deepEqual({ output, error }, { output: vector.output, error: vector.error }, JSON.stringify(vector));
  }
});

test('TIS bool inference matches C# ordinal names, XML quoting, CLR whitespace and inversion', () => {
  const all = cases('tisModelBool'); assert.equal(all.length, 22);
  for (const vector of all) {
    const model = new driver.S7CommPlusTisResultModel(), point = new driver.S7CommPlusTisWatchPointModel();
    point.values.push(Object.assign(new driver.S7CommPlusTisValueModel(), { dataType: vector.type, valueOffset: 0, byteLength: 1, invertBool: vector.invert }));
    model.watchPoints.push(point);
    assert.deepEqual(S7CommPlusTisResultParser.parse(Buffer.from([1]), model).map(pointOutput), vector.output, JSON.stringify(vector));
  }
});

test('TIS value-model clones copy declared C# fields without reading foreign JavaScript properties', () => {
  const value = Object.assign(new driver.S7CommPlusTisValueModel(), { networkId: null, uid: null, pin: null, dataType: null,
    valueOffset: 8, byteLength: 4, validityOffset: 12, validCountOffset: 13, invertBool: true });
  Object.defineProperty(value, 'foreign', { enumerable: true, get() { throw new Error('Foreign property read'); } });
  assert.deepEqual({ ...value.clone() }, { networkId: '', uid: '', pin: '', dataType: '', valueOffset: 8, byteLength: 4,
    validityOffset: 12, validCountOffset: 13, invertBool: true });
});

test('TIS services extract C# sparse blobs in sorted key order with shared empty and retained byte ownership', () => {
  const all = cases('tisModelExtractBlob'); assert.equal(all.length, 16);
  for (const vector of all) {
    const bytes = Buffer.from([0xaa, 0xbb]);
    const input = ({ null: () => null, wrong: () => new driver.ValueBool(true), scalarNull: () => new driver.ValueBlob(0, null),
      scalarEmpty: () => new driver.ValueBlob(0, Buffer.alloc(0)), scalar: () => new driver.ValueBlob(0, bytes),
      sparseNull: () => new driver.ValueBlobSparseArray(null), sparseEmpty: () => new driver.ValueBlobSparseArray(new Map()),
      sparse: () => new driver.ValueBlobSparseArray(new Map([
        [0xffffffff, { value: Buffer.from([99]) }], [7, { value: bytes }], [1, { value: null }], [3, { value: Buffer.alloc(0) }],
      ])) })[vector.mode]();
    const Service = vector.trace ? S7CommPlusTisTraceSubscriptionService : S7CommPlusTisWatchSubscriptionService;
    let result = null; const error = run(() => { result = Service.extractBlob(input); });
    const output = result === null ? null : { hex: result.toString('hex'), sharedEmpty: result === emptyByteArray,
      retainedPayload: vector.mode === 'scalar' ? result === input.getValue() : vector.mode === 'sparse' ? result === input.getValue().get(7).value : false };
    assert.deepEqual({ output, error }, { output: vector.output, error: vector.error }, JSON.stringify(vector));
  }
});

test('TIS subscription-name concatenation preserves actual C# null and Unicode wire bytes', async () => {
  const all = cases('tisModelSubscriptionName'); assert.equal(all.length, 8);
  for (const vector of all) {
    let hex = null, disconnections = 0;
    const Service = vector.trace ? S7CommPlusTisTraceSubscriptionService : S7CommPlusTisWatchSubscriptionService;
    const service = new Service({ sessionId: 1, sessionId2: 0x12345678,
      async sendFunctionAndWait(request) { const writer = new driver.Writer(); request.serialize(writer); hex = writer.build().toString('hex'); return 17; },
      async disconnectTransport() { disconnections++; } });
    const result = await service.createSubscription(vector.name, { jobObjectId: 100 });
    assert.deepEqual({ result, hex, disconnections }, { result: vector.result, hex: vector.hex, disconnections: vector.disconnections }, JSON.stringify(vector));
  }
});
