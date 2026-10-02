import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusSecurityMode, S7CommPlusConnectionState } from '../dist/index.js';

test('expired connect success/failure cannot publish state or close a replacement session, matching C#', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientLateConnect');
  assert.equal(vectors.length, 2);
  for (const vector of vectors) for (const lateTransport of [false, true]) for (const layer of ['client', 'protocol']) {
    const options = new S7CommPlusClientOptions(); options.address = 'plc';
    options.securityMode = S7CommPlusSecurityMode.Tls; options.connectTimeout = 100;
    options.requestTimeout = 321;
    const client = new S7CommPlusClient(options), states = [], errors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => errors.push(args.exception.errorCode));
    let release, finished, connects = 0;
    const blocked = new Promise(resolve => { release = resolve; });
    const completion = new Promise(resolve => { finished = resolve; });
    const createWire = () => {
      const wire = client.protocolSession.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 });
      Object.defineProperty(wire, 'isConnected', { value: true });
    };
    const connect = async (_transport, _options, _signal, beforeAttempt) => {
      beforeAttempt?.();
      if (++connects > 1) { createWire(); return; }
      try {
        if (!lateTransport) createWire();
        await blocked;
        if (vector.lateFailure) throw new Error('late connect failure');
        if (lateTransport) createWire();
      } finally { finished(); }
    };
    if (layer === 'client') client.protocolSession.connect = connect;
    else client.protocolSession.initializeTlsServerSession = () => connect();
    client.protocolSession.tryDisconnect = async () => 0;
    try {
      await assert.rejects(client.connectAsync(), error => error.name === vector.errorType && error.errorCode === vector.errorCode);
      assert.equal(S7CommPlusConnectionState[client.state], vector.timeoutState);
      assert.equal(client.isConnected, vector.timeoutConnected);
      await client.connectAsync();
      assert.equal(client.protocolSession.requestTimeoutMilliseconds, vector.timeoutBeforeLateCompletion);
      release(); await completion; await nextTurn();
      assert.equal(S7CommPlusConnectionState[client.state], vector.state);
      assert.equal(client.isConnected, vector.connected);
      assert.equal(client.protocolSession.requestTimeoutMilliseconds, vector.timeoutAfterLateCompletion);
      assert.deepEqual(states, vector.states); assert.deepEqual(errors, vector.errors);
      assert.equal(connects, vector.factories);
    } finally { release(); await client.disposeAsync(); }
  }
});
