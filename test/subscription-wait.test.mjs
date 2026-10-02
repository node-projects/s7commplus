import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusSubscriptionOptions, S7CommPlusTisWatchRequest, S7CommPlusTisTraceRequest,
  S7CommPlusSubscriptionState, S7CommPlusConnectionState, S7CommPlusTimeoutException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

function fixture() {
  const client = new S7CommPlusClient({ enableWrites: true, address: 'unused', requestTimeout: 10 }); mockConnectedSession(client);
  client.protocolSession.createTransport({ enableWrites: true, address: 'unused', port: 102, localTsap: 0x600,
    remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
  return client;
}

test('TIS waits preserve C# notification budgets and request timeout while waiting longer than a request', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'subscriptionWaitTimeout'); assert.equal(cases.length, 2);
  for (const vector of cases) {
    const client = fixture(), waits = [], requestTimeouts = [], budgets = []; let subscription, deletes = 0;
    const runWithTimeout = client.runWithTimeoutAsync.bind(client);
    client.runWithTimeoutAsync = (operation, action, timeout, signal) => { budgets.push(timeout); return runWithTimeout(operation, action, timeout, signal); };
    client.protocolSession.createTisWatchSubscription = client.protocolSession.createTisTraceSubscription = async () => ({ result: 0, jobObjectId: 41, subscriptionObjectId: 42 });
    client.protocolSession.waitForTisWatchNotifications = client.protocolSession.waitForTisTraceNotifications = async (_id, timeout) => {
      waits.push(timeout); requestTimeouts.push(client.protocolSession.readTimeout);
      await new Promise(resolve => setTimeout(resolve, 50)); void subscription.stopAsync();
      return { result: 0, notifications: [] };
    };
    client.protocolSession.deleteTisWatchSubscription = client.protocolSession.deleteTisTraceSubscription = async () => { deletes++; return 0; };
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: 100 });
    subscription = vector.trace
      ? await client.openTisTraceAsync(Object.assign(new S7CommPlusTisTraceRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) }), options)
      : await client.openBlockOnlineViewAsync(Object.assign(new S7CommPlusTisWatchRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]) }), options);
    await subscription.completion;
    assert.deepEqual(waits, vector.waits); assert.deepEqual(requestTimeouts, vector.requestTimeouts);
    assert.deepEqual(budgets, [10, vector.trace ? 1100 : 1110, 2000]);
    assert.equal(S7CommPlusSubscriptionState[subscription.state], vector.subscriptionState);
    assert.equal(S7CommPlusConnectionState[client.state], vector.state); assert.equal(deletes, vector.deletes);
    client.close();
  }
});

test('TIS wait failures publish client error/state before subscription fault and emit each error once', async () => {
  for (const trace of [false, true]) {
    const client = fixture(), events = []; let deletes = 0;
    client.on('communicationError', () => events.push('client-error'));
    client.on('connectionStateChanged', args => { if (args.newState === S7CommPlusConnectionState.Faulted) events.push('client-fault'); });
    client.protocolSession.createTisWatchSubscription = client.protocolSession.createTisTraceSubscription = async () => ({ result: 0, jobObjectId: 41, subscriptionObjectId: 42 });
    const typed = new S7CommPlusTimeoutException('Wait', 'unused', S7Consts.errCliJobTimeout, 'original');
    client.protocolSession.waitForTisWatchNotifications = client.protocolSession.waitForTisTraceNotifications = async () => {
      await new Promise(resolve => setTimeout(resolve, 30)); throw typed;
    };
    client.protocolSession.deleteTisWatchSubscription = client.protocolSession.deleteTisTraceSubscription = async () => { deletes++; return 0; };
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: 100 });
    const subscription = trace
      ? await client.openTisTraceAsync(Object.assign(new S7CommPlusTisTraceRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) }), options)
      : await client.openBlockOnlineViewAsync(Object.assign(new S7CommPlusTisWatchRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]) }), options);
    subscription.on('communicationError', () => events.push('subscription-error'));
    subscription.on('stateChanged', args => { if (args.newState === S7CommPlusSubscriptionState.Faulted) events.push('subscription-fault'); });
    await assert.rejects(subscription.completion, error => error === typed);
    assert.deepEqual(events, ['client-error', 'client-fault', 'subscription-error', 'subscription-fault']);
    assert.equal(deletes, 1); assert.equal(subscription.faultException, typed); client.close();
  }
});

test('notification wait deadline does not close the live transport and typed failures preserve identity', async () => {
  const client = fixture(), generation = client.sessionGeneration;
  await assert.rejects(client.runWithTimeoutAsync('WaitForTagSubscriptionNotifications', () => new Promise(() => {}), 10),
    error => error instanceof S7CommPlusTimeoutException && error.errorCode === S7Consts.errCliJobTimeout);
  assert.equal(client.sessionGeneration, generation); assert.equal(client.sessionInvalidated, false);
  const typed = new S7CommPlusTimeoutException('Wait', 'unused', S7Consts.errCliJobTimeout, 'original');
  await assert.rejects(client.runWithTimeoutAsync('Wait', async () => { throw typed; }, 100), error => error === typed);
  client.close();
});
