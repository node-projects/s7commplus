import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionState } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('alarm creation errors match C# diagnostic operations, details, endpoint and client events', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'alarmCreationFailure');
  assert.equal(cases.length, 12);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', port: 12345 }); mockConnectedSession(client);
    client.protocolSession.createTransport({ address: 'plc', port: 12345, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    client.protocolSession.lastErrorDetail = 'alarm detail';
    Object.defineProperty(client.protocolSession, 'lastAlarmSubscriptionDiagnostic', { get: () => vector.diagnostic });
    client.protocolSession.createAlarmSubscription = async () => ({ result: vector.code, subscriptionObjectId: 0 });
    let errors = 0, fault; client.on('communicationError', () => { errors++; });
    try { await client.subscribeAlarmsAsync(1033); } catch (error) { fault = error; }
    assert.ok(fault);
    assert.deepEqual({ operation: fault.operation, message: fault.message, error: fault.errorCode,
      state: S7CommPlusConnectionState[client.state], errors },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'diagnostic', 'code'].includes(key))), JSON.stringify(vector));
    client.close();
  }
});
