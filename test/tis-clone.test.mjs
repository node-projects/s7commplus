import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusTisWatchRequest, S7CommPlusTisTraceRequest, S7CommPlusTisResultModel,
  S7CommPlusTisWatchPointModel, S7CommPlusTisValueModel } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
function validation(request) {
  try { request.validate(); return 'none'; }
  catch (error) {
    if (error.message.includes('request blob')) return 'RequestBlob';
    if (error.message.includes('trigger blob')) return 'TriggerBlob';
    if (error.message.includes('interpretation blob')) return 'InterpretationBlob';
    throw error;
  }
}
test('watch clones match C# Unicode defaults, blob validation and nested model copies', () => {
  const cases = vectors.filter(vector => vector.kind === 'tisWatchClone'); assert.equal(cases.length, 42);
  for (const vector of cases) {
    const request = Object.assign(new S7CommPlusTisWatchRequest(), {
      jobName: vector.name, lastLifecycleStage: null,
      requestBlob: vector.mode === 0 ? null : vector.mode === 1 ? Buffer.alloc(0) : Buffer.from([1, 2]),
      triggerBlob: vector.mode === 2 ? Buffer.from([3]) : Buffer.alloc(0),
      resultModel: vector.mode === 0 ? null : new S7CommPlusTisResultModel()
    });
    if (request.resultModel) {
      const point = Object.assign(new S7CommPlusTisWatchPointModel(), { networkId: null, uid: 'U', pin: null, rloOffset: 7 });
      point.values.push(Object.assign(new S7CommPlusTisValueModel(), { networkId: null, uid: 'V', pin: null, dataType: null,
        valueOffset: 8, byteLength: 4, validityOffset: 12, validCountOffset: 13, invertBool: true }));
      request.resultModel.watchPoints.push(point);
    }
    const clone = request.clone(), result = validation(clone);
    if (request.requestBlob?.length) request.requestBlob[0] = 99;
    if (request.triggerBlob?.length) request.triggerBlob[0] = 99;
    if (request.resultModel) request.resultModel.watchPoints[0].values[0].valueOffset = 99;
    assert.deepEqual({ jobName: clone.jobName, stage: clone.lastLifecycleStage, request: clone.requestBlob.toString('hex'),
      trigger: clone.triggerBlob.toString('hex'), validation: result,
      points: clone.resultModel.watchPoints.map(point => ({ networkId: point.networkId, uid: point.uid, pin: point.pin,
        rloOffset: point.rloOffset, values: point.values.map(value => ({ networkId: value.networkId, uid: value.uid, pin: value.pin,
          dataType: value.dataType, valueOffset: value.valueOffset, byteLength: value.byteLength,
          validityOffset: value.validityOffset, validCountOffset: value.validCountOffset, invertBool: value.invertBool })) }))
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'name', 'mode'].includes(key))), JSON.stringify(vector));
  }
});
test('trace clones match C# Unicode defaults, optional data and independent blob copies', () => {
  const cases = vectors.filter(vector => vector.kind === 'tisTraceClone'); assert.equal(cases.length, 42);
  for (const vector of cases) {
    const request = Object.assign(new S7CommPlusTisTraceRequest(), {
      jobName: vector.name, lastLifecycleStage: null, requestBlob: vector.mode === 2 ? Buffer.from([1, 2]) : null,
      triggerBlob: vector.mode === 2 ? Buffer.from([3]) : null, interpretationBlob: vector.mode === 1 ? null : Buffer.from([4, 5]),
      clientData: vector.mode === 0 ? null : vector.mode === 1 ? Buffer.alloc(0) : Buffer.from([6, 7]),
      largeBufferSizeUsed: 0xffffffff, useContinuingJob: true
    });
    const clone = request.clone(), result = validation(clone);
    for (const bytes of [request.requestBlob, request.triggerBlob, request.interpretationBlob, request.clientData])
      if (bytes?.length) bytes[0] = 99;
    assert.deepEqual({ jobName: clone.jobName, stage: clone.lastLifecycleStage, validation: result,
      request: clone.requestBlob.toString('hex'), trigger: clone.triggerBlob.toString('hex'),
      interpretation: clone.interpretationBlob.toString('hex'), clientData: clone.clientData?.toString('hex') ?? null,
      largeBufferSizeUsed: clone.largeBufferSizeUsed, useContinuingJob: clone.useContinuingJob
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'name', 'mode'].includes(key))), JSON.stringify(vector));
  }
});
