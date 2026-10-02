import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusProtocolSession } from '../dist/internal/s7commplus-protocol-session.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions, S7CommPlusSecurityMode } from '../dist/index.js';
import { ProtocolSessionAdapter } from '../dist/internal/protocol-session-adapter.js';

test('cached protocol adapter shares C# connection state and separates transport disconnect from ID clearing', async () => {
  const vector = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).find(v => v.kind === 'sessionAdapter');
  assert.ok(vector);
  let disconnects = 0;
  const session = new S7CommPlusProtocolSession({ readTimeout: 5000, disconnect() { disconnects++; } });
  const adapter = session.protocolSession;
  assert.ok(adapter instanceof ProtocolSessionAdapter); assert.equal(adapter.constructor.name, vector.className);
  session.setSessionIds(0xffffffff, 42); session.setRequestTimeout(1234); adapter.lastError = 239;
  assert.deepEqual({ lastError: adapter.lastError, readTimeout: adapter.readTimeout, sessionId: adapter.sessionId, sessionId2: adapter.sessionId2 }, vector.before);
  assert.equal(session.lastError, 239); assert.equal(adapter.receivedPdu === session.receivedPdu, vector.sharedReceivedPdu);
  assert.equal(adapter === session.protocolSession, vector.cachedAdapter);
  session.resetServices = () => { throw Error('Transport-only disconnect must not reset service state'); };
  await adapter.disconnectTransport(); assert.equal(disconnects, 1);
  assert.deepEqual({ sessionId: adapter.sessionId, sessionId2: adapter.sessionId2 }, vector.afterDisconnect);
  adapter.clearSessionIds();
  assert.deepEqual({ sessionId: adapter.sessionId, sessionId2: adapter.sessionId2 }, vector.afterClear);
  for (const method of vector.methods) assert.equal(typeof adapter[method[0].toLowerCase() + method.slice(1)], 'function', method);
});

test('protocol services use the adapter and retain request/result identity across forwarding', async () => {
  const session = new S7CommPlusProtocolSession();
  const adapter = session.protocolSession, request = {}, response = {}, notification = {}, calls = [];
  const result = { result: 17, notification };
  for (const method of ['sendFunction', 'sendFunctionAndWait', 'waitForPdu', 'waitForNotification', 'checkResponse', 'deleteObject'])
    session[method] = (...args) => { calls.push([method, args]); return method === 'waitForNotification' ? result : 17; };
  assert.equal(await adapter.sendFunction(request), 17); assert.equal(await adapter.sendFunctionAndWait(request), 17);
  assert.equal(await adapter.waitForPdu(123), 17); assert.equal(await adapter.waitForNotification(42, 456), result);
  assert.equal(adapter.checkResponse(request, response), 17); assert.equal(await adapter.deleteObject(42), 17);
  assert.deepEqual(calls, [['sendFunction', [request]], ['sendFunctionAndWait', [request]], ['waitForPdu', [123]],
    ['waitForNotification', [42, 456]], ['checkResponse', [request, response]], ['deleteObject', [42]]]);
  for (const service of [session.metadata, session.textLists, session.alarmBrowser, session.tagSubscriptions,
    session.alarmSubscriptions, session.tisWatchSubscriptions, session.tisTraceSubscriptions]) assert.equal(service.requests.session, adapter);
});

test('adapter intentionally closes native wire transport without reporting a receive fault or resetting session state', async () => {
  let failures = 0;
  const session = new S7CommPlusProtocolSession({ readTimeout: 5000, disconnect() {}, receiveFailed() { failures++; } });
  const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x100,
    remoteTsap: Buffer.from('SIMATIC-ROOT-ES'), connectTimeout: 1000 });
  session.setSessionIds(123, 456); session.omsSecret = Buffer.from([1, 2, 3]);
  const received = session.receivedPdu;
  session.resetServices = () => { throw Error('Adapter must leave service cleanup to its caller'); };
  await session.protocolSession.disconnectTransport();
  assert.equal(wire.isConnected, false); assert.equal(failures, 0);
  assert.equal(session.sessionId, 123); assert.equal(session.sessionId2, 456);
  assert.equal(session.receivedPdu, received); assert.deepEqual(session.omsSecret, Buffer.from([1, 2, 3]));
  session.protocolSession.clearSessionIds(); assert.equal(session.sessionId, 0); assert.equal(session.sessionId2, 0);
});

test('canonical session class exposes every C# session-contract member with TypeScript casing', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const vector = vectors.find(vector => vector.kind === 'sessionContract'); assert.ok(vector);
  const session = new S7CommPlusProtocolSession();
  assert.equal(session.constructor.name, vector.className); assert.equal(NativeProtocolSession, S7CommPlusProtocolSession);
  const camelCase = name => name[0].toLowerCase() + name.slice(1);
  for (const method of vector.methods) assert.equal(typeof session[camelCase(method)], 'function', method);
  for (const property of vector.properties) assert.ok(camelCase(property) in session, property);
  assert.equal(session.requestTimeoutMilliseconds, 5000); assert.equal(session.isConnected, false);
});

test('standalone options-based Connect maps transport/credentials and reports negotiated mode', async () => {
  for (const mode of [S7CommPlusSecurityMode.Tls, S7CommPlusSecurityMode.LegacyChallenge]) {
    const session = new S7CommPlusProtocolSession(), options = new S7CommPlusClientOptions();
    Object.assign(options, { address: 'plc', port: 1234, localTsap: 42, remoteTsap: 'SIMATIC-ROOT-ES',
      connectTimeout: 123, requestTimeout: 456, securityMode: mode, password: 'pw', username: 'user' });
    const signal = new AbortController().signal;
    const check = (transport, receivedSignal) => {
      assert.deepEqual(transport, { address: 'plc', port: 1234, localTsap: 42,
        remoteTsap: Buffer.from('SIMATIC-ROOT-ES'), connectTimeout: 123 });
      assert.equal(receivedSignal, signal); assert.equal(session.readTimeout, 123);
    };
    session.initializeTlsServerSession = async (transport, receivedSignal, password, username) => {
      check(transport, receivedSignal); assert.equal(password, 'pw'); assert.equal(username, 'user');
    };
    session.connectLegacyChallenge = async (transport, receivedOptions, receivedSignal) => {
      check(transport, receivedSignal); assert.equal(receivedOptions, options);
      return 0;
    };
    assert.equal(await session.connect(options, signal), 0);
    assert.equal(session.negotiatedSecurityMode, mode); assert.equal(options.negotiatedSecurityMode, mode);
    assert.equal(session.requestTimeoutMilliseconds, 456);
    assert.equal(await session.disconnect(50), 0); assert.equal(session.requestTimeoutMilliseconds, 456);
  }
});
