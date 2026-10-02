import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { S7CommPlusProtocolRequests } from '../dist/internal/protocol-requests.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_TIS_SERVICE_FAILURE_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const cases = kind => vectors.filter(vector => vector.kind === kind);
const fault = error => ({ type: error.name, message: error.message, parameter: error.paramName ?? null });
async function run(action) { try { return { result: await action(), error: null, caught: null }; } catch (caught) { return { result: null, error: fault(caught), caught }; } }
function harness(vector) {
  const calls = [], injection = Object.assign(new Error('Injected TIS failure.'), { name: 'InvalidOperationException' });
  let actionIndex = 0;
  const action = method => {
    const next = vector.actions[actionIndex++]; assert.ok(next, `Unexpected ${method}: ${JSON.stringify(vector)}`);
    assert.equal(next.method, method); if (next.error) throw injection;
    if (next.hex !== null) session.receivedPdu = new driver.Reader(Buffer.from(next.hex, 'hex'));
    return next.result;
  };
  const send = async request => {
    const writer = new driver.Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex'));
    return action('send');
  };
  const session = { sessionId: 1, sessionId2: 0x12345678, sendFunction: send, sendFunctionAndWait: send, checkResponse: () => 0,
    async deleteObject(id) { calls.push('delete:' + id); return action('delete'); },
    async disconnectTransport() { calls.push('disconnect'); },
    async waitForNotification(id, timeout) {
      calls.push(`wait:${id}:${timeout}`); if (vector.mode === 'waitThrow') throw injection;
      return { result: vector.mode === 'pollParserThrow' ? 77 : 0, notification: session.notification };
    },
  };
  const Service = vector.flavor === 'watch' ? S7CommPlusTisWatchSubscriptionService : S7CommPlusTisTraceSubscriptionService;
  const service = new Service(vector.mode === 'nullSession' ? null : session);
  return { calls, injection, session, service, finish() { assert.equal(actionIndex, vector.actions.length); assert.deepEqual(calls, vector.calls); } };
}
const stateOutput = state => ({ job: state.jobObjectId, subscription: state.subscriptionObjectId,
  reference: state.subscriptionRefObjectId, sequence: state.pollSequenceNumber });

test('TIS job/subscription creation retains C# thrown failures, stage changes and cleanup call order', async () => {
  const all = cases('tisServiceCreateFailure'); assert.equal(all.length, 19);
  for (const vector of all) {
    const h = harness(vector), watch = vector.flavor === 'watch';
    const request = Object.assign(watch ? new driver.S7CommPlusTisWatchRequest() : new driver.S7CommPlusTisTraceRequest(), {
      requestBlob: Buffer.from([1, 2]), triggerBlob: Buffer.from([3]), jobName: 'Job測試',
      ...(!watch ? { interpretationBlob: Buffer.from([4, 5]), clientData: Buffer.from([6]), largeBufferSizeUsed: 4096,
        useContinuingJob: vector.flavor === 'continuing' } : {}),
    });
    if (vector.mode === 'watchClone') request.resultModel.watchPoints.push(null);
    const output = await run(async () => (await h.service.create(request)).result);
    assert.deepEqual({ result: output.result, error: output.error, sameFailure: output.caught === h.injection,
      stage: request.lastLifecycleStage, diagnostic: h.service.lastDiagnostic, remaining: h.service.subscriptions.size },
    { result: vector.result, error: vector.error, sameFailure: vector.sameFailure, stage: vector.stage,
      diagnostic: vector.diagnostic, remaining: vector.remaining }, JSON.stringify(vector));
    h.finish();
  }
});

test('TIS deletion retains C# first failures, partially reset IDs and removal before cleanup', async () => {
  const all = cases('tisServiceDeleteFailure'); assert.equal(all.length, 40);
  for (const vector of all) {
    const h = harness(vector), state = { jobObjectId: vector.job, subscriptionObjectId: vector.subscription,
      subscriptionRefObjectId: 201, pollSequenceNumber: 0 };
    h.service.subscriptions.set(200, state);
    const output = await run(() => h.service.delete(200)), second = await h.service.delete(200);
    assert.deepEqual({ result: output.result, second, error: output.error, sameFailure: output.caught === h.injection,
      state: stateOutput(state), remaining: h.service.subscriptions.size },
    { result: vector.result, second: vector.second, error: vector.error, sameFailure: vector.sameFailure,
      state: vector.state, remaining: vector.remaining }, JSON.stringify(vector));
    h.finish();
  }
});

test('TIS live and polled notifications retain C# dereference/parser failures and credit renewal order', async () => {
  const all = cases('tisServiceWaitFailure'); assert.equal(all.length, 22);
  for (const vector of all) {
    const h = harness(vector), state = { jobObjectId: 100, subscriptionObjectId: 200, subscriptionRefObjectId: 201, pollSequenceNumber: 0xffffffff };
    const notification = new driver.Notification(2);
    notification.add1Timestamp = 621355968001234567n; notification.notificationSequenceNumber = 7; notification.notificationCreditTick = 8;
    notification.values.set(9, vector.mode === 'sparseNull' ? new driver.ValueBlobSparseArray(null) : new driver.ValueBlob(0, Buffer.from([128, 0, 0, 3])));
    notification.values.set(10, new driver.ValueUSInt(255)); notification.values.set(11, new driver.ValueBool(true));
    if (vector.mode === 'valuesNull') notification.values = null;
    h.session.notification = vector.mode === 'noNotification' ? null : notification;
    if (vector.flavor === 'watch') {
      const model = new driver.S7CommPlusTisResultModel(), point = new driver.S7CommPlusTisWatchPointModel();
      point.rloOffset = ['parserThrow', 'pollParserThrow'].includes(vector.mode) ? 0x7fffffff : 0;
      point.values.push(Object.assign(new driver.S7CommPlusTisValueModel(), { dataType: 'DInt', byteLength: 4, valueOffset: 0 }));
      model.watchPoints.push(point); state.resultModel = model;
    }
    if (vector.mode !== 'unknown') h.service.subscriptions.set(200, state);
    const output = await run(() => h.service.waitForNotifications(200, 50));
    assert.deepEqual({ result: output.result?.result ?? null, count: output.result?.notifications.length ?? null, error: output.error,
      sameFailure: output.caught === h.injection, state: stateOutput(state), diagnostic: h.service.lastDiagnostic,
      remaining: h.service.subscriptions.size },
    { result: vector.result, count: vector.count, error: vector.error, sameFailure: vector.sameFailure,
      state: vector.state, diagnostic: vector.diagnostic, remaining: vector.remaining }, JSON.stringify(vector));
    h.finish();
  }
});

test('protocol request methods retain C# null-session dereference timing and earlier invalid-input guards', async () => {
  const all = cases('protocolRequestsNullSession'); assert.equal(all.length, 12);
  for (const vector of all) {
    const requests = new S7CommPlusProtocolRequests(null), value = new driver.ValueInt(-17);
    const action = {
      explore: () => requests.explore(123, null), sendExplore: () => requests.sendExplore(new driver.ExploreRequest(2)),
      getVariable: () => requests.getVariable(123, 456), getVarSubstreamed: () => requests.getVarSubstreamed(123, 456),
      createObject: () => requests.createObject(new driver.CreateObjectRequest(2, 0, true)), notification: () => requests.waitNotification(123, 456),
      setCredit: () => requests.setSubscriptionCreditLimit(123, -1), setVariable: () => requests.setVariable(123, 456, value),
      setMulti: () => requests.setMultiVariablesRaw(123, [1], [value]), invalidCredit: () => requests.setSubscriptionCreditLimit(0, -1),
      invalidVariable: () => requests.setVariable(0, 456, value), invalidMulti: () => requests.setMultiVariablesRaw(123, [1], []),
    }[vector.operation];
    const output = await run(action);
    assert.deepEqual({ result: typeof output.result === 'number' ? output.result : output.result?.result ?? null, error: output.error },
      { result: vector.result, error: vector.error }, vector.operation);
  }
});
