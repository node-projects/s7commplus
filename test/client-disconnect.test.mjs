import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionException, S7CommPlusConnectionState } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

test('disconnect matches C# errors, detached-session details, event order and idempotence', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientDisconnect');
  assert.equal(cases.length, 24);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', port: vector.port });
    client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
      beforeAttempt?.();
      const wire = client.protocolSession.createTransport({ address: 'plc', port: vector.port, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
    };
    await client.connectAsync();
    client.protocolSession.lastErrorDetail = vector.detail;
    const typed = new S7CommPlusConnectionException('CustomDisconnect', 'retained', S7Consts.errCliAccessDenied, false, 'typed failure');
    let disconnects = 0;
    client.protocolSession.tryDisconnect = async () => {
      disconnects++;
      if (vector.mode === 'unexpected') throw new Error('oracle disconnect');
      if (vector.mode === 'typed') throw typed;
      return { invalid: S7Consts.errCliInvalidParams, timeout: S7Consts.errCliJobTimeout, closed: S7Consts.errTCPNotConnected }[vector.mode] ?? 0;
    };
    const events = [];
    client.on('connectionStateChanged', args => events.push({ kind: 'state', state: S7CommPlusConnectionState[args.newState] }));
    client.on('communicationError', ({ exception: error }) => events.push({ kind: 'error', errorType: error.name,
      message: error.message, endpoint: error.endpoint, operation: error.operation, code: error.errorCode,
      transient: error.isTransient, cause: error.cause?.message ?? null, retainedIdentity: error === typed }));
    await client.disconnectAsync(); await client.disconnectAsync();
    assert.deepEqual(events, vector.events, JSON.stringify(vector));
    assert.equal(S7CommPlusConnectionState[client.state], vector.state);
    assert.equal(client.isConnected, vector.connected); assert.equal(disconnects, vector.disconnects);
    await client.disposeAsync();
  }
});
