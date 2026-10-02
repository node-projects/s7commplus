import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusTagSubscription, S7CommPlusSubscriptionOptions,
  S7CommPlusSubscriptionState } from '../dist/index.js';
import { S7CommPlusErrorClassifier } from '../dist/internal/error-classifier.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

function fixture() {
  const options = new S7CommPlusClientOptions(); options.address = 'plc'; options.requestTimeout = 10; options.disconnectTimeout = 250;
  const levels = []; options.logger = { log(level) { levels.push(level); } };
  const client = new S7CommPlusClient(options); mockConnectedSession(client);
  client.protocolSession.createTransport({ address: 'unused', port: 102, localTsap: 0x600,
    remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
  return { client, levels };
}

test('subscription deletion guards, timeout scope, failures, retained faults and logging match C#', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'subscriptionDelete'); assert.equal(cases.length, 8);
  for (const vector of cases) {
    const { client, levels } = fixture(), errors = [], subscriptionErrors = [], timeouts = [];
    const subscription = new S7CommPlusTagSubscription(new Map());
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { deleteOnStop: vector.mode !== 'disabled' });
    client.on('communicationError', args => errors.push(args.exception.errorCode));
    subscription.on('communicationError', args => subscriptionErrors.push(args.exception.errorCode));
    if (vector.mode === 'absent') client.protocolSession.closeTransport();
    if (['closed', 'faulted'].includes(vector.mode)) subscription.markFaulted(S7CommPlusErrorClassifier.createException('Wait', 'plc',
      vector.mode === 'closed' ? S7Consts.errTCPConnectionReset : S7Consts.errTCPReceiveTimeout));
    let calls = 0;
    await client.tryDeleteSubscriptionAsync('DeleteTagSubscription', subscription, options, async () => {
      calls++; timeouts.push(client.protocolSession.readTimeout);
      if (vector.mode === 'throws') throw new Error('delete failure');
      if (vector.mode === 'delayed') await new Promise(resolve => setTimeout(resolve, 50));
      return vector.mode === 'status' ? S7Consts.errCliInvalidParams : 0;
    });
    assert.equal(calls, vector.calls, vector.mode); assert.deepEqual(timeouts, vector.timeouts, vector.mode);
    assert.deepEqual(errors, vector.errors, vector.mode); assert.deepEqual(subscriptionErrors, vector.subscriptionErrors, vector.mode);
    assert.deepEqual(levels, vector.levels, vector.mode); assert.equal(S7CommPlusSubscriptionState[subscription.state], vector.state);
    assert.equal(subscription.faultException?.errorCode ?? null, vector.faultCode);
    assert.equal(subscription.faultException?.endpoint ?? null, vector.faultEndpoint);
    assert.equal(subscription.faultException?.message ?? null, vector.faultMessage); client.close();
  }
});

test('deletion deadlines preserve the live transport and stale subscriptions cannot delete replacement objects', async () => {
  const { client, levels } = fixture(), subscription = new S7CommPlusTagSubscription(new Map()), options = new S7CommPlusSubscriptionOptions();
  client.config.disconnectTimeout = 10;
  const generation = client.sessionGeneration;
  await client.tryDeleteSubscriptionAsync('DeleteTagSubscription', subscription, options, () => new Promise(() => {}));
  assert.equal(subscription.faultException.errorCode, S7Consts.errCliJobTimeout);
  assert.equal(client.sessionGeneration, generation); assert.equal(client.sessionInvalidated, false);
  assert.deepEqual(levels, ['warning']);
  let calls = 0;
  await client.tryDeleteSubscriptionAsync('DeleteTagSubscription', subscription, options, async () => { calls++; return 0; }, generation - 1);
  assert.equal(calls, 0); client.close();
});
