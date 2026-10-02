import { S7CommPlusTraceReference } from '../dist/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusTagSubscription, S7CommPlusTisTraceSubscription, S7CommPlusTisTraceNotification,
  S7CommPlusSubscriptionOptions, S7CommPlusConnectionState, S7CommPlusSubscriptionState } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('subscription consecutive timeout counters and success resets match actual C# loops', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'subscriptionTimeoutSequence');
  assert.equal(cases.length, 40);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ enableWrites: true, address: 'plc', port: 12345 }); mockConnectedSession(client);
    client.protocolSession.lastErrorDetail = 'sequence detail';
    Object.defineProperty(client.protocolSession, 'lastTisWatchDiagnostic', { get: () => 'watch diagnostic' });
    const subscription = vector.flavor === 'trace' ? new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42)) : new S7CommPlusTagSubscription(new Map());
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { deleteOnStop: false, maxConsecutiveTimeoutsBeforeFault: vector.threshold });
    let waits = 0, publishes = 0;
    const wait = async () => {
      const result = vector.codes[waits++];
      if (waits === vector.codes.length) void subscription.stopAsync();
      return { result, notifications: vector.withNotifications ? [null] : null };
    };
    const publish = () => publishes++;
    try {
      if (vector.flavor === 'trace') {
        client.protocolSession.waitForTisTraceNotifications = async () => {
          const { result } = await wait();
          return { result, notifications: vector.withNotifications ? [new S7CommPlusTisTraceNotification(0n, 0, 0, null, null, null, null)] : null };
        };
        subscription.on('notificationReceived', publish);
        await client.runTisTraceSubscriptionLoopAsync(subscription, options, 42);
      } else if (vector.flavor === 'watch') await client.runTisWatchLoopAsync(vector.operation, subscription, options, wait, publish);
      else await client.runSubscriptionLoopAsync(vector.operation, subscription, options, wait, publish);
    } catch (error) { assert.equal(error, subscription.faultException); }
    const fault = subscription.faultException;
    assert.deepEqual({ waits, publishes, message: fault?.message ?? null, errorOperation: fault?.operation ?? null,
      code: fault?.errorCode ?? null, state: S7CommPlusConnectionState[client.state], subscriptionState: S7CommPlusSubscriptionState[subscription.state] },
    Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'flavor', 'threshold', 'codes', 'withNotifications', 'operation'].includes(key))), JSON.stringify(vector));
    client.close();
  }
});
