import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionException, S7CommPlusSubscription, S7CommPlusConnectionState } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('alarm language-discovery and creation errors match C# operation, details, identity and event order', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmPreparationFailure');
  assert.equal(cases.length, 96);
  const markFaulted = S7CommPlusSubscription.prototype.markFaulted;
  try {
    for (const vector of cases) {
      const client = new S7CommPlusClient({ address: 'plc', port: 12345 }); mockConnectedSession(client);
      client.protocolSession.lastErrorDetail = vector.detail;
      Object.defineProperty(client.protocolSession, 'lastAlarmSubscriptionDiagnostic', { get: () => vector.diagnostic });
      const typed = new S7CommPlusConnectionException('RetainedAlarm', 'retained', S7Consts.errCliAccessDenied, false, 'typed alarm failure');
      const result = () => {
        if (vector.mode === 'unexpected') throw new Error('alarm preparation failure');
        if (vector.mode === 'typed') throw typed;
        return { invalid: S7Consts.errCliInvalidParams, timeout: S7Consts.errCliJobTimeout, closed: S7Consts.errTCPNotConnected,
          denied: S7Consts.errCliAccessDenied }[vector.mode];
      };
      let cultureCalls = 0, createCalls = 0, markedFault;
      client.protocolSession.getCpuCultureInfo = async () => { cultureCalls++; return { result: result(), cultureInfo: null }; };
      client.protocolSession.createAlarmSubscription = async () => { createCalls++; return { result: result(), subscriptionObjectId: 0 }; };
      const events = [], order = [];
      client.on('communicationError', () => { events.push('error'); order.push('clientError'); });
      client.on('connectionStateChanged', args => { events.push(S7CommPlusConnectionState[args.newState]); order.push('clientState'); });
      S7CommPlusSubscription.prototype.markFaulted = function(error) { markedFault = error; order.push('subscriptionFault'); return markFaulted.call(this, error); };
      let fault;
      try { if (vector.stage === 'culture') await client.subscribeAlarmsAsync(); else await client.subscribeAlarmsAsync([1033, 1031], 1033); }
      catch (error) { fault = error; }
      assert.deepEqual({ cultureCalls, createCalls, errorType: fault?.name ?? null, message: fault?.message ?? null,
        endpoint: fault?.endpoint ?? null, operation: fault?.operation ?? null, code: fault?.errorCode ?? null,
        transient: fault?.isTransient ?? null, cause: fault?.cause?.message ?? null, retainedIdentity: fault === typed,
        events, state: S7CommPlusConnectionState[client.state] },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'stage', 'mode', 'diagnostic', 'detail'].includes(key))), JSON.stringify(vector));
      assert.equal(markedFault, vector.stage === 'create' ? fault : undefined);
      assert.deepEqual(order, ['clientError', ...(events.length > 1 ? ['clientState'] : []), ...(vector.stage === 'create' ? ['subscriptionFault'] : [])]);
      client.close();
    }
  } finally { S7CommPlusSubscription.prototype.markFaulted = markFaulted; }
});
