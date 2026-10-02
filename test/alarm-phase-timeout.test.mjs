import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusSubscriptionOptions, S7CommPlusConnectionState } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('alarm discovery and creation receive separate C# attempt budgets and restore timeout scopes', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmPhaseTimeout');
  assert.equal(cases.length, 6);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', port: 12345, requestTimeout: vector.configuredTimeout }); mockConnectedSession(client);
    const phaseTimeouts = [], completions = []; let cultureCalls = 0, createCalls = 0;
    const delay = milliseconds => { const task = new Promise(resolve => setTimeout(resolve, milliseconds)); completions.push(task); return task; };
    client.protocolSession.getCpuCultureInfo = async () => {
      cultureCalls++; phaseTimeouts.push(client.protocolSession.readTimeout); await delay(vector.cultureDelay);
      return { result: 0, cultureInfo: { languageIds: [1033] } };
    };
    client.protocolSession.createAlarmSubscription = async () => {
      createCalls++; phaseTimeouts.push(client.protocolSession.readTimeout); await delay(vector.createDelay);
      return { result: 0, subscriptionObjectId: 42 };
    };
    client.runAlarmSubscriptionLoopAsync = async () => {};
    const events = [];
    client.on('communicationError', () => events.push('error'));
    client.on('connectionStateChanged', args => events.push(S7CommPlusConnectionState[args.newState]));
    let fault, subscription;
    try {
      const action = () => client.subscribeAlarmsAsync(Object.assign(new S7CommPlusSubscriptionOptions(), { deleteOnStop: false }));
      subscription = await (vector.scoped ? client.executeWithTimeoutAsync(650, action) : action());
      await subscription.stopAsync();
    } catch (error) { fault = error; }
    assert.deepEqual({ cultureCalls, createCalls, phaseTimeouts, restoredTimeout: client.protocolSession.readTimeout,
      errorType: fault?.name ?? null, operation: fault?.operation ?? null, message: fault?.message ?? null,
      endpoint: fault?.endpoint ?? null, code: fault?.errorCode ?? null, events,
      state: S7CommPlusConnectionState[client.state], succeeded: subscription != null },
    Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'mode', 'scoped', 'configuredTimeout', 'cultureDelay', 'createDelay'].includes(key))), JSON.stringify(vector));
    await Promise.all(completions); client.close();
  }
});
