import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusSubscriptionOptions, S7CommPlusTisWatchRequest,
  S7CommPlusSubscriptionState, S7CommPlusConnectionState } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('public watch loop matches C# diagnostic errors, timeout threshold and null notification lists', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'subscriptionWatchFailure');
  assert.equal(cases.length, 16);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ enableWrites: true, address: 'plc' }); mockConnectedSession(client);
    client.protocolSession.createTransport({ enableWrites: true, address: 'plc', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    client.protocolSession.lastErrorDetail = 'watch detail'; let waits = 0, deletes = 0, subscription;
    client.protocolSession.createTisWatchSubscription = async () => ({ result: 0, jobObjectId: 41, subscriptionObjectId: 42 });
    Object.defineProperty(client.protocolSession, 'lastTisWatchDiagnostic', { get: () => vector.diagnostic });
    client.protocolSession.waitForTisWatchNotifications = async () => {
      waits++; await new Promise(resolve => setTimeout(resolve, 30));
      if (vector.code === 0) void subscription.stopAsync();
      return { result: vector.code, notifications: null };
    };
    client.protocolSession.deleteTisWatchSubscription = async () => { deletes++; return 0; };
    subscription = await client.openBlockOnlineViewAsync(Object.assign(new S7CommPlusTisWatchRequest(), {
      requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2])
    }), Object.assign(new S7CommPlusSubscriptionOptions(), { maxConsecutiveTimeoutsBeforeFault: 1 }));
    try { await subscription.completion; } catch (error) { assert.equal(error, subscription.faultException); }
    const fault = subscription.faultException;
    assert.deepEqual({ waits, operation: fault?.operation ?? null, message: fault?.message ?? null, error: fault?.errorCode ?? null,
      state: S7CommPlusConnectionState[client.state], subscriptionState: S7CommPlusSubscriptionState[subscription.state], deletes
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'diagnostic', 'code'].includes(key))), JSON.stringify(vector));
    client.close();
  }
});
