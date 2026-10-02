import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusSecurityMode, S7CommPlusConnectionState, Notification, Reader } from '../dist/index.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7Consts } from '../dist/net/errors.js';

test('late disconnect cleanup preserves the replacement session and C# event trace', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientLateDisconnect');
  assert.equal(cases.length, 3);
  for (const vector of cases) {
    const options = new S7CommPlusClientOptions(); options.address = 'plc'; options.securityMode = S7CommPlusSecurityMode.Tls;
    options.disconnectTimeout = 100; options.requestTimeout = 321;
    const client = new S7CommPlusClient(options), states = [], errors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => errors.push(args.exception.errorCode));
    let connects = 0, release, finish;
    const blocked = new Promise(resolve => { release = resolve; });
    const completed = new Promise(resolve => { finish = resolve; });
    client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
      beforeAttempt?.(); connects++;
      const wire = client.protocolSession.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
      client.protocolSession.setSessionIds(connects === 1 ? 42 : 99, connects === 1 ? 43 : 100);
    };
    client.protocolSession.deleteObject = async id => {
      if (id !== 42) return 0;
      try {
        await blocked;
        if (vector.mode === 'throw') throw new Error('late disconnect failure');
        return vector.mode === 'error' ? S7Consts.errCliInvalidParams : 0;
      } finally { finish(); }
    };
    try {
      await client.connectAsync(); await client.disconnectAsync();
      assert.equal(S7CommPlusConnectionState[client.state], vector.timeoutState);
      assert.equal(client.isConnected, vector.timeoutConnected);
      await client.connectAsync();
      const wire = client.protocolSession.isoTransport, secret = Buffer.alloc(32, 77);
      client.protocolSession.omsSecret = secret;
      client.protocolSession.lastError = S7Consts.errCliAccessDenied;
      client.protocolSession.lastErrorDetail = 'replacement detail';
      const waiting = client.protocolSession.waitForNotification(123, 1000);
      release(); await completed; await nextTurn();
      assert.equal(S7CommPlusConnectionState[client.state], vector.state);
      assert.equal(client.isConnected, vector.connected);
      assert.deepEqual(states, vector.states); assert.deepEqual(errors, vector.errors);
      assert.equal(connects, vector.factories);
      assert.equal(client.protocolSession.isoTransport, wire);
      assert.equal(client.protocolSession.sessionId, 99); assert.equal(client.protocolSession.sessionId2, 100);
      assert.equal(client.protocolSession.omsSecret, secret); assert.deepEqual(secret, Buffer.alloc(32, 77));
      assert.equal(client.protocolSession.lastError, S7Consts.errCliAccessDenied);
      assert.equal(client.protocolSession.lastErrorDetail, vector.detail);
      assert.equal(client.protocolSession.readTimeout, vector.requestTimeout);
      const notification = new Notification(2); notification.subscriptionObjectId = 123;
      client.protocolSession.pushNotification(notification);
      assert.equal((await waiting).notification, notification);
    } finally { release(); await client.disposeAsync(); }
  }
});

test('an old DeleteObject completion cannot consume a replacement response or clear reused session IDs', async () => {
  const session = new NativeProtocolSession({ readTimeout: 321 });
  const options = { address: 'plc', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 };
  session.createTransport(options); session.setSessionIds(42, 43);
  let release;
  const blocked = new Promise(resolve => { release = resolve; });
  session.sendFunctionAndWait = async () => { await blocked; return 0; };
  const deleting = session.deleteObject(42);
  const replacement = session.createTransport(options); session.setSessionIds(42, 44);
  const reader = new Reader(Buffer.from([1, 2, 3, 4])); reader.offset = 1; session.receivedPdu = reader;
  try {
    release(); assert.equal(await deleting, S7Consts.errTCPNotConnected);
    assert.equal(session.isoTransport, replacement);
    assert.equal(session.sessionId, 42); assert.equal(session.sessionId2, 44);
    assert.equal(session.receivedPdu, reader); assert.equal(reader.offset, 1);
  } finally { release(); session.closeTransport(); }
});
