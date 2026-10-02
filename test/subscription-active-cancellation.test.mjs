import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getEventListeners } from 'node:events';
import { S7CommPlusClient, S7CommPlusSubscription, S7CommPlusConnectionState, S7CommPlusTisWatchRequest,
  S7CommPlusTisTraceRequest, S7CommPlusConnectionException, PlcTagInt, ItemAddress } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('active subscription cancellation matches C# wrapped errors, live transport and restored attempt timeout', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'subscriptionActiveCancellation');
  assert.equal(cases.length, 10);
  const markFaulted = S7CommPlusSubscription.prototype.markFaulted;
  try {
    for (const vector of cases) for (const customReason of [false, true]) {
      const client = new S7CommPlusClient({ enableWrites: true, address: 'plc', port: 12345, requestTimeout: 1200 }); mockConnectedSession(client);
      let enter, release, calls = 0, requestTimeout = 0, closes = 0, markedFault;
      const entered = new Promise(resolve => { enter = resolve; }); const held = new Promise(resolve => { release = resolve; });
      const closeTransport = client.protocolSession.closeTransport.bind(client.protocolSession);
      client.protocolSession.closeTransport = (...args) => { closes++; return closeTransport(...args); };
      const hold = async () => { calls++; requestTimeout = client.protocolSession.readTimeout; enter(); await held; return { result: 0, jobObjectId: 41, subscriptionObjectId: 42 }; };
      client.protocolSession.createTagSubscription = client.protocolSession.createTisWatchSubscription
        = client.protocolSession.createTisTraceSubscription = client.protocolSession.createAlarmSubscription = hold;
      client.protocolSession.getCpuCultureInfo = async () => { await hold(); return { result: 0, cultureInfo: { languageIds: [1033] } }; };
      const events = [], order = [];
      client.on('communicationError', () => { events.push('error'); order.push('clientError'); });
      client.on('connectionStateChanged', args => { events.push(S7CommPlusConnectionState[args.newState]); order.push('clientState'); });
      S7CommPlusSubscription.prototype.markFaulted = function(error) { markedFault = error; order.push('subscriptionFault'); return markFaulted.call(this, error); };
      const controller = new AbortController();
      const request = Object.assign(vector.flavor === 'trace' ? new S7CommPlusTisTraceRequest() : new S7CommPlusTisWatchRequest(), {
        requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) });
      const create = () => vector.flavor === 'tag' ? client.subscribeTagsAsync([new PlcTagInt('tag', new ItemAddress(), 5)], null, controller.signal)
        : vector.flavor === 'watch' ? client.openBlockOnlineViewAsync(request, undefined, controller.signal)
        : vector.flavor === 'trace' ? client.openTisTraceAsync(request, undefined, controller.signal)
        : vector.flavor === 'alarm' ? client.subscribeAlarmsAsync(1033, undefined, controller.signal)
        : client.subscribeAlarmsAsync(undefined, controller.signal);
      const pending = vector.scoped ? client.executeWithTimeoutAsync(650, create, controller.signal) : create();
      await entered;
      controller.abort(customReason ? new S7CommPlusConnectionException('Caller', 'caller', S7Consts.errCliAccessDenied, false, 'caller cancellation') : undefined);
      let fault;
      try { await pending; } catch (error) { fault = error; }
      try {
        assert.deepEqual({ calls, requestTimeout, restoredTimeout: client.protocolSession.readTimeout,
          errorType: fault?.name ?? null, message: fault?.message ?? null, operation: fault?.operation ?? null,
          endpoint: fault?.endpoint ?? null, code: fault?.errorCode ?? null, transient: fault?.isTransient ?? null,
          cancellationCause: fault?.cause === controller.signal.reason, events, state: S7CommPlusConnectionState[client.state],
          connected: client.isConnected, sessionConnected: client.protocolSession.isConnected, closes },
        Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'flavor', 'scoped'].includes(key))), JSON.stringify(vector));
        assert.equal(markedFault, ['culture', 'trace'].includes(vector.flavor) ? undefined : fault);
        assert.deepEqual(order, ['clientError', 'clientState', ...(['culture', 'trace'].includes(vector.flavor) ? [] : ['subscriptionFault'])]);
        assert.equal(getEventListeners(controller.signal, 'abort').length, 0);
      } finally { release(); await client.queue; client.close(); }
    }
  } finally { S7CommPlusSubscription.prototype.markFaulted = markFaulted; }
});

test('timeout wrapper releases abort listeners after success, failures, timeout and pre-cancellation', async () => {
  const client = new S7CommPlusClient({ enableWrites: true, address: 'plc' });
  const typed = new S7CommPlusConnectionException('Read', 'plc', S7Consts.errCliAccessDenied, false, 'denied');
  for (const outcome of ['success', 'typed', 'unexpected', 'timeout', 'preCanceled']) {
    const controller = new AbortController();
    if (outcome === 'preCanceled') controller.abort();
    const original = new Error('synchronous failure');
    const action = () => {
      if (outcome === 'typed') throw typed;
      if (outcome === 'unexpected' || outcome === 'preCanceled') throw original;
      if (outcome === 'timeout') return new Promise(() => {});
      return Promise.resolve(42);
    };
    let result, fault;
    try { result = await client.runWithTimeoutAsync('Read', action, 20, controller.signal); }
    catch (error) { fault = error; }
    if (outcome === 'success') assert.equal(result, 42);
    else if (outcome === 'typed') assert.equal(fault, typed);
    else if (outcome === 'timeout') assert.equal(fault.errorCode, S7Consts.errCliJobTimeout);
    else assert.equal(fault.cause, outcome === 'preCanceled' ? controller.signal.reason : original);
    assert.equal(getEventListeners(controller.signal, 'abort').length, 0, outcome);
    controller.abort();
  }
  client.close();
});
