import { S7CommPlusTraceReference } from '../dist/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionException, S7CommPlusTagSubscription, S7CommPlusTisTraceSubscription,
  S7CommPlusSubscriptionOptions, S7CommPlusConnectionState, S7CommPlusSubscriptionState, S7CommPlusTisTraceNotification } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('subscription thrown wait and publication errors match C# wrapping, identity and event order', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'subscriptionThrownFailure');
  assert.equal(cases.length, 32);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ enableWrites: true, address: 'plc', port: vector.port }); mockConnectedSession(client);
    const subscription = vector.flavor === 'trace' ? new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42)) : new S7CommPlusTagSubscription(new Map());
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { deleteOnStop: false });
    const original = vector.isTyped ? new S7CommPlusConnectionException('RetainedOperation', 'retained', S7Consts.errCliAccessDenied, false, 'typed failure') : new Error('notification failure');
    let waits = 0, publishes = 0;
    const wait = async () => { waits++; if (vector.stage === 'wait') throw original; return { result: 0, notifications: [null] }; };
    const publish = () => { publishes++; throw original; };
    const events = [];
    client.on('communicationError', () => events.push('clientError'));
    client.on('connectionStateChanged', args => events.push('client:' + S7CommPlusConnectionState[args.newState]));
    subscription.on('communicationError', () => events.push('subscriptionError'));
    subscription.on('stateChanged', args => events.push('subscription:' + S7CommPlusSubscriptionState[args.newState]));
    let fault;
    try {
      if (vector.flavor === 'trace') {
        client.protocolSession.waitForTisTraceNotifications = async () => { await wait(); return { result: 0, notifications: [new S7CommPlusTisTraceNotification(0n, 0, 0, null, null, null, null)] }; };
        subscription.on('notificationReceived', publish);
        await client.runTisTraceSubscriptionLoopAsync(subscription, options, 42);
      } else if (vector.flavor === 'watch') await client.runTisWatchLoopAsync(vector.operation, subscription, options, wait, publish);
      else await client.runSubscriptionLoopAsync(vector.operation, subscription, options, wait, publish);
    } catch (error) { fault = error; }
    assert.deepEqual({ waits, publishes, events, errorType: fault?.name ?? null, message: fault?.message ?? null,
      endpoint: fault?.endpoint ?? null, errorOperation: fault?.operation ?? null, code: fault?.errorCode ?? null,
      transient: fault?.isTransient ?? null, cause: fault?.cause?.message ?? null, retainedIdentity: fault === original,
      subscriptionIdentity: fault === subscription.faultException, state: S7CommPlusConnectionState[client.state],
      subscriptionState: S7CommPlusSubscriptionState[subscription.state] },
    Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'flavor', 'stage', 'isTyped', 'port', 'operation'].includes(key))), JSON.stringify(vector));
    client.close();
  }
});
