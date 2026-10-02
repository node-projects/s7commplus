import test from 'node:test';
import assert from 'node:assert/strict';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Notification, Reader, Writer, ProtocolError, S7CommPlusException, S7CommPlusTimeoutException, S7CommPlusConnectionException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { readFileSync } from 'node:fs';
import { Functioncode, Ids, Opcode, GetVariableRequest, PlcTagInt, ItemAddress, ValueInt, ValueStruct, ValueBlob, ValueByteArray } from '../dist/index.js';
import { S7CommPlusClientOptions, S7CommPlusSecurityMode } from '../dist/index.js';

test('native request timeout transition matches C# and preserves operation overrides and failed-connect restoration', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'requestTimeoutTransition'); assert.equal(cases.length, 12);
  for (const vector of cases) {
    const session = new NativeProtocolSession({ readTimeout: 17, disconnect() {} });
    const options = new S7CommPlusClientOptions(); options.securityMode = S7CommPlusSecurityMode.Tls;
    options.requestTimeout = vector.requestTimeout;
    const transport = { address: 'plc', port: 102, localTsap: 0x600, remoteTsap: options.remoteTsapBytes, connectTimeout: vector.connectTimeout };
    session.initializeTlsServerSession = async () => {
      assert.equal(session.readTimeout, vector.connectTimeout);
      const wire = session.createTransport(transport);
      assert.equal(wire.receiveTimeoutMilliseconds, vector.connectTimeout);
      assert.equal(wire.sendTimeoutMilliseconds, vector.connectTimeout);
    };
    await session.connect(transport, options);
    assert.equal(session.requestTimeoutMilliseconds, vector.protocolTimeout);
    assert.equal(session.isoTransport.receiveTimeoutMilliseconds, vector.receiveTimeout);
    assert.equal(session.isoTransport.sendTimeoutMilliseconds, vector.sendTimeout);
    await session.tryDisconnect(50); assert.equal(session.readTimeout, vector.protocolTimeout);
    session.closeTransport(50); assert.equal(session.readTimeout, vector.protocolTimeout);
  }
  let operationTimeout;
  const session = new NativeProtocolSession({ readTimeout: 17, get operationTimeout() { return operationTimeout; }, disconnect() {} });
  session.setRequestTimeout(321); assert.equal(session.readTimeout, 321);
  operationTimeout = 75; assert.equal(session.readTimeout, 75);
  operationTimeout = undefined; assert.equal(session.readTimeout, 321);
  const options = new S7CommPlusClientOptions(); options.securityMode = S7CommPlusSecurityMode.Tls;
  const failure = new Error('connect failed');
  session.initializeTlsServerSession = async () => { assert.equal(session.readTimeout, 123); throw failure; };
  await assert.rejects(session.connect({ address: 'plc', port: 102, localTsap: 0x600, remoteTsap: options.remoteTsapBytes, connectTimeout: 123 }, options), error => error === failure);
  assert.equal(session.readTimeout, 123);
});

test('native Connect owns security selection, fallback cleanup and negotiated-mode reporting', async () => {
  for (const mode of [S7CommPlusSecurityMode.Tls, S7CommPlusSecurityMode.LegacyChallenge, S7CommPlusSecurityMode.Auto]) {
    for (const tlsFails of [false, true]) {
      const calls = [], failure = new S7CommPlusConnectionException('Connect', 'plc', S7Consts.errTCPConnectionFailed, true, 'TLS failed');
      const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {}, receiveFailed() { throw Error('Status conversion must not report an additional receive failure'); } });
      const options = new S7CommPlusClientOptions(); options.securityMode = mode;
      options.logger = { log(level) { assert.equal(level, 'information'); calls.push('log'); } };
      const transport = { address: 'plc', port: 102, localTsap: 0x600, remoteTsap: options.remoteTsapBytes, connectTimeout: 100 };
      session.initializeTlsServerSession = async () => { calls.push('tls'); if (tlsFails) throw failure; };
      session.connectLegacyChallenge = async (_transport, _options, _signal, before) => { before?.(); calls.push('legacy'); return 0; };
      session.tryDisconnect = async timeout => { assert.equal(timeout, options.disconnectTimeoutMilliseconds); calls.push('disconnect'); return 0; };
      const connect = session.connect(transport, options, undefined, () => calls.push('before'));
      if (mode === S7CommPlusSecurityMode.Tls && tlsFails) {
        assert.equal(await connect, S7Consts.errTCPConnectionFailed); assert.equal(session.negotiatedSecurityMode, S7CommPlusSecurityMode.Tls);
        assert.deepEqual(calls, ['before', 'tls']);
      } else {
        assert.equal(await connect, 0);
        const legacy = mode === S7CommPlusSecurityMode.LegacyChallenge || mode === S7CommPlusSecurityMode.Auto && tlsFails;
        assert.equal(session.negotiatedSecurityMode, legacy ? S7CommPlusSecurityMode.LegacyChallenge : S7CommPlusSecurityMode.Tls);
        assert.equal(options.negotiatedSecurityMode, session.negotiatedSecurityMode);
        assert.deepEqual(calls, mode === S7CommPlusSecurityMode.LegacyChallenge ? ['before', 'legacy']
          : tlsFails ? ['before', 'tls', 'log', 'disconnect', 'before', 'legacy'] : ['before', 'tls']);
      }
    }
  }
});

test('native online capabilities preserve C# value types, detached buffers and failures', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  for (const value of [new ValueBlob(0, Buffer.from([1, 2, 3])), new ValueByteArray([1, 2, 3]), new ValueInt(7), null]) {
    session.requests.getVariable = async (objectId, address) => {
      assert.equal(objectId, 50); assert.equal(address, 4196); return { result: 0, value };
    };
    const output = await session.getOnlineCapabilities();
    if (value instanceof ValueBlob || value instanceof ValueByteArray) {
      assert.equal(output.result, 0); assert.deepEqual(output.capabilities, Buffer.from([1, 2, 3]));
      output.capabilities[0] = 99; assert.equal(value.getValue()[0], 1);
    } else { assert.equal(output.result, S7Consts.errIsoInvalidPDU); assert.equal(output.capabilities, null); }
  }
  session.requests.getVariable = async () => ({ result: S7Consts.errTCPConnectionReset, value: new ValueBlob(0, Buffer.from([1])) });
  assert.deepEqual(await session.getOnlineCapabilities(), { result: S7Consts.errTCPConnectionReset, capabilities: null });
  assert.equal(session.isConnected, false);
});

test('CloseTransport disposes without deleting, resets state even on failure and releases waits with the original error', async () => {
  for (const disposalFails of [false, true]) {
    const session = new NativeProtocolSession({ readTimeout: 321, disconnect() {} });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 });
    session.setSessionIds(42, 43); session.resetRequestCounters(17, 19, 21);
    const secret = Buffer.alloc(32, 55); session.omsSecret = secret;
    session.deleteObject = () => { assert.fail('CloseTransport must not send DeleteObject'); };
    wire.close = () => { assert.equal(session.readTimeout, 75); if (disposalFails) throw new Error('dispose failure'); };
    const failure = new Error('receive failed'), code = S7Consts.errS7CommPlusLegacyAuthentication;
    const raw = session.receiveNextS7plusPdu(60000), notification = session.waitForNotification(42, 60000);
    const pending = session.waitForExpectedResponse(Functioncode.DeleteObject, 1, 60000, () => {}, error => session.rejectExpectedResponse(error));
    const rejected = assert.rejects(pending, error => error === failure);
    assert.equal(session.closeTransport(75, code, failure), disposalFails ? S7Consts.errTCPDataReceive : 0);
    await rejected; assert.equal((await raw).result, code); assert.equal((await notification).result, code);
    assert.equal(session.readTimeout, 321); assert.equal(session.sessionId, 0); assert.equal(session.sessionId2, 0);
    assert.equal(session.isoTransport, undefined); assert.deepEqual(secret, Buffer.alloc(32));
    assert.equal(session.getNextSequenceNumber(), 1); assert.equal(session.receivedPdu.remaining, 0);
    assert.equal(session.closeTransport(), 0);
    session.enqueueReceivedPdu(Buffer.from([1, 2]));
    assert.deepEqual((await session.receiveNextS7plusPdu(100)).pdu.buffer, Buffer.from([1, 2]));
  }
});

test('TryDisconnect restores timeout and clears session state after success, send failure and disposal failure', async () => {
  for (const outcome of ['success', 'sendResult', 'sendThrow', 'disposeThrow', 'bothThrow', 'disconnected', 'noSession']) {
    const session = new NativeProtocolSession({ readTimeout: 321, disconnect() {} });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 });
    Object.defineProperty(wire, 'isConnected', { value: outcome !== 'disconnected' });
    session.setSessionIds(outcome === 'noSession' ? 0 : 42, 43);
    session.resetRequestCounters(17, 19, 21);
    const secret = Buffer.alloc(32, 55); session.omsSecret = secret;
    const rawWait = session.receiveNextS7plusPdu(60000);
    let deletes = 0, closes = 0;
    session.deleteObject = async id => {
      deletes++; assert.equal(id, 42); assert.equal(session.readTimeout, 75);
      if (outcome === 'sendThrow' || outcome === 'bothThrow') throw new Error('delete failure');
      return outcome === 'sendResult' ? S7Consts.errCliJobTimeout : 0;
    };
    wire.close = () => {
      closes++;
      if (outcome === 'disposeThrow' || outcome === 'bothThrow') throw new Error('dispose failure');
    };
    const expected = outcome === 'sendResult' ? S7Consts.errCliJobTimeout
      : outcome === 'sendThrow' || outcome === 'bothThrow' ? S7Consts.errTCPDataSend
      : outcome === 'disposeThrow' ? S7Consts.errTCPDataReceive : 0;
    assert.equal(await session.tryDisconnect(75), expected); assert.equal(session.lastError, expected);
    assert.equal(deletes, outcome === 'disconnected' || outcome === 'noSession' ? 0 : 1);
    assert.equal(closes, 1); assert.equal(session.readTimeout, 321);
    assert.equal(session.isoTransport, undefined); assert.equal(session.sessionId, 0); assert.equal(session.sessionId2, 0);
    assert.deepEqual(secret, Buffer.alloc(32)); assert.equal(session.omsSecret, undefined);
    assert.equal((await rawWait).result, S7Consts.errTCPNotConnected);
    assert.equal(session.getNextSequenceNumber(), 1);
    assert.equal(session.receivedPdu.remaining, 0);
    assert.equal(wire.listenerCount('pdu'), 0); assert.equal(wire.listenerCount('failure'), 0);
  }
});

test('DeleteObject follows C# session deletion and ordinary object response policies', async () => {
  for (const ownSession of [false, true]) {
    for (const status of [0n, 1n]) {
      let cleared = 0;
      const session = new NativeProtocolSession({ sessionId: 42, sessionId2: 43, readTimeout: 100,
        clearSessionIds() { cleared++; }, disconnect() {}, async exchange(request) {
          session.prepareRequest(request);
          const writer = new Writer().u8(2).u8(Opcode.Response).u16(0).u16(Functioncode.DeleteObject).u16(0)
            .u16(request.sequenceNumber).u8(0).vlq(status, 64).u32(request.deleteObjectId);
          if (!ownSession) writer.vlq(request.integrityId + 1); // C# treats integrity differences diagnostically.
          return new Reader(writer.build());
        } });
      assert.equal(await session.deleteObject(ownSession ? 42 : 99), ownSession || status === 0n ? 0 : -1);
      assert.equal(session.sessionId, ownSession ? 0 : 42);
      assert.equal(session.sessionId2, ownSession ? 0 : 43);
      assert.equal(cleared, ownSession ? 1 : 0);
    }
  }
});

test('TLS initialization owns old-session reset and secret cleanup on connection failure', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 });
  const options = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 };
  const secret = Buffer.alloc(32, 0x55), failure = new Error('connect failed');
  session.setSessionIds(42, 43); session.serverSessionVersion = new ValueStruct(1); session.omsSecret = secret;
  const wire = session.createTransport(options); session.createTransport = () => wire;
  wire.connect = async () => {
    assert.equal(session.sessionId, 0); assert.equal(session.sessionId2, 0); assert.equal(session.serverSessionVersion, undefined);
    assert.equal(session.omsSecret, undefined); assert.deepEqual(secret, Buffer.alloc(32)); throw failure;
  };
  await assert.rejects(session.initializeTlsServerSession(options), error => error === failure);
  assert.equal(session.isoTransport, undefined); assert.equal(session.hasExpectedResponse, false);
  assert.equal((await session.receiveNextS7plusPdu(60000)).result, S7Consts.errTCPNotConnected);
  assert.equal(wire.listenerCount('pdu'), 0); assert.equal(wire.listenerCount('failure'), 0);
  session.clearSessionSecrets(); assert.equal(session.omsSecret, undefined);
});

test('session owns transport replacement, receive callbacks and explicit failure cleanup', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  const options = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 };
  const old = session.createTransport(options); session.setSessionIds(42, 43);
  const current = session.createTransport(options);
  assert.equal(session.isoTransport, current); assert.equal(old.listenerCount('pdu'), 0); assert.equal(old.listenerCount('failure'), 0);
  old.emit('pdu', Buffer.from([2, 0x77])); assert.equal((await session.receiveNextS7plusPdu(1)).result, S7Consts.errCliJobTimeout);
  current.emit('pdu', Buffer.from([2, 0x77])); assert.equal((await session.receiveNextS7plusPdu(1)).pdu.buffer.toString('hex'), '0277');
  const raw = session.receiveNextS7plusPdu(1000);
  current.emit('failure', new ProtocolError('bad frame')); assert.equal((await raw).result, S7Consts.errIsoInvalidPDU);
  assert.equal(session.isoTransport, current); assert.equal(session.sessionId, 42); assert.equal(session.sessionId2, 43);
  assert.equal(session.lastError, S7Consts.errIsoInvalidPDU);
  const notification = session.waitForNotification(42, 60000);
  session.closeTransport();
  assert.equal((await notification).result, S7Consts.errTCPNotConnected);
  assert.equal(current.listenerCount('pdu'), 0); assert.equal(current.listenerCount('failure'), 0);
  assert.equal((await session.waitForNotification(42, 60000)).result, S7Consts.errTCPNotConnected);
});

test('clearing session IDs keeps them cleared even when a transport fixture advertises old IDs', () => {
  let clears = 0;
  const session = new NativeProtocolSession({ sessionId: 42, sessionId2: 43, clearSessionIds() { clears++; } });
  assert.equal(session.sessionId, 42); assert.equal(session.sessionId2, 43);
  session.setSessionIds(84, 85); assert.equal(session.sessionId, 84); assert.equal(session.sessionId2, 85);
  session.clearSessionIds(); assert.equal(session.sessionId, 0); assert.equal(session.sessionId2, 0); assert.equal(clears, 1);
});

test('session-owned subscriptions isolate identical PLC object IDs and reset on teardown', async () => {
  function makeSession() {
    return new NativeProtocolSession({ sessionId: 1, sessionId2: 2, disconnect() {}, async exchange(request) {
      assert.equal(request.functionCode, Functioncode.CreateObject);
      return new Reader(new Writer().u8(2).u8(Opcode.Response).u16(0).u16(Functioncode.CreateObject).u16(0)
        .u16(request.sequenceNumber).u8(0x34).vlq(0).u8(1).vlq(77).u32(0).build());
    } });
  }
  const first = makeSession(), second = makeSession();
  const firstTag = new PlcTagInt('first', new ItemAddress(), 5), secondTag = new PlcTagInt('second', new ItemAddress(), 5);
  for (const [session, tag] of [[first, firstTag], [second, secondTag]])
    assert.deepEqual(await session.createTagSubscription([tag], 1000, 10), { result: 0, subscriptionObjectId: 77 });
  for (const [session, expected] of [[first, 42], [second, 84]]) {
    const notification = new Notification(2); notification.subscriptionObjectId = 77; notification.values.set(1, new ValueInt(expected));
    session.pushNotification(notification);
    assert.equal((await session.waitForTagSubscriptionNotifications(77, 10, 0)).result, 0);
  }
  assert.equal(firstTag.value, 42); assert.equal(secondTag.value, 84);
  const retained = first.tagSubscriptions; await first.disconnectTransport(); assert.equal(first.tagSubscriptions, retained);
  assert.equal((await first.waitForTagSubscriptionNotifications(77, 60000, 0)).result, S7Consts.errCliInvalidParams);
  assert.equal((await second.waitForTagSubscriptionNotifications(77, 1, 0)).result, S7Consts.errCliJobTimeout);
  second.resetServices(); assert.equal((await second.waitForTagSubscriptionNotifications(77, 60000, 0)).result, S7Consts.errCliInvalidParams);
});

test('session-owned expected-response waits match C# queued selection and timeout traces', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'expectedResponseDispatch');
  assert.equal(vectors.length, 4);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({}); let failure = 0;
    for (const hex of vector.inputs) session.enqueueReceivedPdu(Buffer.from(hex, 'hex'));
    const received = await session.waitForExpectedResponse(vector.function, vector.sequence, 10, () => {}, error => {
      failure = typeof error === 'number' ? error : S7Consts.errCliJobTimeout;
      session.rejectExpectedResponse(error instanceof Error ? error : new Error(String(error)));
    }).catch(() => null);
    assert.equal(received?.buffer.toString('hex') ?? null, vector.received);
    assert.equal(failure, vector.error); assert.equal(session.hasExpectedResponse, false);
  }
});

test('session header peek matches C# unknown, short and ten-byte response selection', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'responsePeekDispatch');
  assert.equal(vectors.length, 4);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({}); let failure = 0;
    for (const hex of vector.inputs) session.enqueueReceivedPdu(Buffer.from(hex, 'hex'));
    const received = await session.waitForExpectedResponse(vector.function, vector.sequence, 10, () => {}, error => {
      failure = typeof error === 'number' ? error : S7Consts.errCliJobTimeout;
      session.rejectExpectedResponse(error instanceof Error ? error : new Error(String(error)));
    }).catch(() => null);
    assert.equal(received?.buffer.toString('hex') ?? null, vector.received, vector.scenario);
    assert.equal(failure, vector.error, vector.scenario);
  }
});

test('session-owned system events match C# raw receive results and preserve fatal diagnostics', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'receiveSystemEvent');
  assert.equal(vectors.length, 3);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({ endpoint: 'fixture' });
    const pdu = Buffer.concat([Buffer.from([0xfe]), Buffer.from(vector.payload, 'hex')]);
    assert.equal(session.dispatchReceivedPdu(pdu), null);
    const received = await session.receiveNextS7plusPdu(1);
    assert.equal(received.result, vector.error); assert.equal(received.pdu, null);
  }
});

test('responses arriving during notification waits are discarded as in C#', async () => {
  const vector = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).find(vector => vector.kind === 'notificationResponseDiscard');
  assert.ok(vector);
  const session = new NativeProtocolSession({ sessionId: 1 });
  const waiting = session.waitForNotification(42, 10);
  assert.equal(session.dispatchReceivedPdu(Buffer.from(vector.pdu, 'hex')), null);
  assert.equal((await waiting).result, vector.error);
  assert.equal((await session.receiveNextS7plusPdu(1)).result, vector.rawError);
});

test('expected-response ownership rejects overlap and releases on teardown and send errors', async () => {
  const session = new NativeProtocolSession({});
  const failure = new Error('transport closed');
  const waiting = session.waitForExpectedResponse(1, 2, 60000, () => {}, error => session.rejectExpectedResponse(error));
  assert.equal(session.hasExpectedResponse, true);
  assert.throws(() => session.waitForExpectedResponse(1, 3, 60000, () => {}, () => {}), /Invalid session request state/);
  session.rejectExpectedResponse(failure); await assert.rejects(waiting, error => error === failure);
  assert.equal(session.hasExpectedResponse, false);
  const sending = session.waitForExpectedResponse(1, 4, 60000, () => { throw failure; }, error => session.rejectExpectedResponse(error));
  await assert.rejects(sending, error => error === failure); assert.equal(session.hasExpectedResponse, false);
  session.publishReceiveError(S7Consts.errTCPConnectionReset); let code;
  const queuedError = session.waitForExpectedResponse(1, 5, 60000, () => {}, error => { code = error; session.rejectExpectedResponse(failure); });
  await assert.rejects(queuedError, error => error === failure); assert.equal(code, S7Consts.errTCPConnectionReset);
});

test('session sequence and integrity counters match C# for every function and unsigned wrap', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'requestCounters');
  assert.equal(vectors.length, 4);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({}); session.resetRequestCounters(vector.sequence, vector.read, vector.write);
    for (const call of vector.calls) {
      assert.equal(session.getNextSequenceNumber(), call.sequence);
      assert.equal(session.getNextIntegrityId(call.function), call.integrity, `function ${call.function}`);
    }
  }
});

test('session request preparation preserves no-integrity requests and legacy initialization', () => {
  const session = new NativeProtocolSession({ sessionId: 0 });
  const request = new GetVariableRequest(2); request.withIntegrityId = false; request.integrityId = 99;
  session.prepareRequest(request);
  assert.equal(request.sessionId, Ids.ObjectNullServerSession); assert.equal(request.sequenceNumber, 1); assert.equal(request.integrityId, 99);
  request.withIntegrityId = true; session.prepareRequest(request, true);
  assert.equal(request.protocolVersion, 3); assert.equal(request.sequenceNumber, 2); assert.equal(request.integrityId, 1);
  const v1 = new GetVariableRequest(1); session.prepareRequest(v1, true); assert.equal(v1.protocolVersion, 1);
  session.resetRequestCounters(2, 0xffffffff, 0);
  assert.equal(session.getNextSequenceNumber(), 3); assert.equal(session.getNextIntegrityId(Functioncode.GetVariable), 0);
  assert.equal(session.getNextIntegrityId(Functioncode.SetVarSubStreamed), 1);
  assert.equal(session.getNextIntegrityId(Functioncode.GetVariable), 1);
  session.resetRequestCounters(); assert.equal(session.getNextSequenceNumber(), 1);
  assert.equal(session.getNextIntegrityId(Functioncode.SetVariable), 1);
});

test('prepared requests match actual C# sender fields and serialized bytes', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'requestPreparation');
  assert.equal(vectors.length, 24);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({ sessionId: vector.sessionId }); session.resetRequestCounters(65535, 17, 31);
    const request = new GetVariableRequest(vector.version);
    Object.assign(request, { withIntegrityId: vector.withIntegrity, integrityId: 99, inObjectId: 50, address: 4196 });
    session.prepareRequest(request, vector.legacyDigestActive);
    assert.equal(request.protocolVersion, vector.protocolVersion); assert.equal(request.sequenceNumber, vector.sequence);
    assert.equal(request.integrityId, vector.integrity); assert.equal(request.sessionId, vector.effectiveSessionId);
    const writer = new Writer(); request.serialize(writer); assert.equal(writer.build().toString('hex'), vector.hex);
  }
});

test('session-owned one-way and waiting sends serialize the actual C# sender fixtures', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'requestPreparation');
  assert.equal(vectors.length, 24);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({ readTimeout: 100, legacyDigestActive: vector.legacyDigestActive });
    session.setSessionIds(vector.sessionId, 0);
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 });
    try {
      for (const waiting of [false, true]) {
        session.resetRequestCounters(65535, 17, 31);
        const request = new GetVariableRequest(vector.version);
        Object.assign(request, { withIntegrityId: vector.withIntegrity, integrityId: 99, inObjectId: 50, address: 4196 });
        let sends = 0;
        wire.send = (payload, version) => {
          sends++; assert.equal(payload.toString('hex'), vector.hex); assert.equal(version, vector.protocolVersion);
          if (waiting) session.onDataReceived(new Writer().u8(version).u8(Opcode.Response).u16(0).u16(request.functionCode)
            .u16(0).u16(request.sequenceNumber).u8(0x34).vlq(0).build());
        };
        assert.equal(await (waiting ? session.sendFunctionAndWait(request) : session.sendFunction(request)), 0);
        assert.equal(sends, 1); assert.equal(session.hasExpectedResponse, false);
        if (waiting) assert.equal(session.receivedPdu.offset, 0);
      }
    } finally { session.closeTransport(); }
  }
});

test('session operation guard prevents stale waiting and one-way sends', async () => {
  const failure = new Error('Operation belongs to a closed session'); let sends = 0, stale = false;
  const session = new NativeProtocolSession({ readTimeout: 100, validateOperation() { if (stale) throw failure; } });
  const options = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 };
  const wire = session.createTransport(options);
  stale = true;
  wire.send = () => sends++;
  try {
    assert.throws(() => session.createTransport(options), error => error === failure);
    assert.equal(session.isoTransport, wire);
    await assert.rejects(session.sendFunction(new GetVariableRequest(2)), error => error === failure);
    await assert.rejects(session.sendFunctionAndWait(new GetVariableRequest(2)), error => error === failure);
    await assert.rejects(session.request(Functioncode.GetVariable, () => Buffer.alloc(0)), error => error === failure);
    assert.equal(sends, 0); assert.equal(session.hasExpectedResponse, false);
  } finally { session.closeTransport(); }
});
test('native session routes notifications by subscription and releases pending waits on disconnect', async () => {
  const session = new NativeProtocolSession({ sessionId: 1, sessionId2: 2, readTimeout: 100,
    async exchange() { return new Reader(Buffer.from([2])); }, async send() {}, disconnect() {}, clearSessionIds() {} });
  const first = new Notification(2); first.subscriptionObjectId = 42;
  const second = new Notification(2); second.subscriptionObjectId = 43;
  session.pushNotification(first); session.pushNotification(second);
  assert.equal((await session.waitForNotification(43, 10)).notification, second);
  assert.equal((await session.waitForNotification(0, 10)).notification, first);
  const waiting = session.waitForNotification(42, 100); session.pushNotification(first);
  assert.equal((await waiting).notification, first);
  assert.equal((await session.waitForNotification(42, 1)).result, S7Consts.errCliJobTimeout);
  const interrupted = session.waitForNotification(42, 1000); await session.disconnectTransport();
  assert.equal((await interrupted).result, S7Consts.errTCPNotConnected);
});
test('native notification routing retains independent copies for both C# subscription IDs', async () => {
  const session = new NativeProtocolSession({ sessionId: 1 });
  const notification = new Notification(2); notification.subscriptionObjectId = 42; notification.p2SubscriptionObjectId = 43;
  const first = session.waitForNotification(42, 100), second = session.waitForNotification(43, 100);
  session.pushNotification(notification);
  assert.equal((await first).notification, notification); assert.equal((await second).notification, notification);
  session.pushNotification(notification);
  assert.equal((await session.waitForNotification(0, 10)).notification, notification);
  assert.equal((await session.waitForNotification(0, 10)).notification, notification);
  notification.p2SubscriptionObjectId = 42; session.pushNotification(notification);
  await session.waitForNotification(42, 10);
  assert.equal((await session.waitForNotification(42, 1)).result, S7Consts.errCliJobTimeout);
});
test('notification waits after session teardown return connection loss instead of starting another timer', async () => {
  const session = new NativeProtocolSession({ sessionId: 0 });
  assert.deepEqual(await session.waitForNotification(42, 60000), { result: S7Consts.errTCPNotConnected, notification: null });
});

test('notification dispatch matches C# direct wildcard, targeted and response-queued delivery', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'notificationDispatch');
  assert.equal(vectors.length, 6);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({ sessionId: 1 });
    const reader = new Reader(Buffer.from(vector.pdu, 'hex')); const notification = new Notification(reader.u8()); reader.u8(); notification.deserialize(reader);
    let first = true;
    if (vector.expectedResponseFirst) session.pushNotification(notification, true);
    if (vector.scenario === 'idleBeforeWait') session.enqueueReceivedPdu(Buffer.from(vector.pdu, 'hex'));
    for (const expected of vector.reads) {
      const pending = session.waitForNotification(expected.subscriptionId, 10);
      if (first && !vector.expectedResponseFirst && vector.scenario !== 'idleBeforeWait') session.pushNotification(notification);
      first = false;
      const actual = await pending;
      assert.equal(actual.result, expected.error, vector.scenario);
      assert.equal(actual.notification?.subscriptionObjectId ?? null, expected.primary, vector.scenario);
      assert.equal(actual.notification?.p2SubscriptionObjectId ?? null, expected.secondary, vector.scenario);
    }
  }
});

test('notification dispatch preserves queued receive errors and cleans up rejected decoders', async () => {
  const session = new NativeProtocolSession({ sessionId: 1 });
  session.publishReceiveError(S7Consts.errTCPConnectionReset);
  assert.deepEqual(await session.waitForNotification(42, 60000), { result: S7Consts.errTCPConnectionReset, notification: null });
  assert.equal(session.hasWaitingNotification, false);
  session.enqueueReceivedPdu(Buffer.from([2, 0x33]));
  await assert.rejects(session.waitForNotification(42, 60000), error =>
    error instanceof ProtocolError && error.message === 'Truncated UInt32 VLQ value.');
  assert.equal(session.hasWaitingNotification, false);
  session.enqueueReceivedPdu(Buffer.from([2, 0x32]));
  assert.equal((await session.waitForNotification(42, 1)).result, S7Consts.errCliJobTimeout);
  assert.equal(session.hasWaitingNotification, false);
});
test('native protocol transport failures return C# error codes to service callers', async () => {
  const cases = [
    [Object.assign(new Error('reset'), { code: 'ECONNRESET' }), S7Consts.errTCPConnectionReset],
    [Object.assign(new Error('broken pipe'), { code: 'EPIPE' }), S7Consts.errTCPConnectionReset],
    [Object.assign(new Error('refused'), { code: 'ECONNREFUSED' }), S7Consts.errTCPConnectionFailed],
    [Object.assign(new Error('unreachable'), { code: 'EHOSTUNREACH' }), S7Consts.errTCPUnreachableHost],
    [new Error('PLC request timed out (function 123)'), S7Consts.errCliJobTimeout],
    [new Error('Client is not connected'), S7Consts.errTCPNotConnected],
    [new Error('Legacy packet digest mismatch'), S7Consts.errS7CommPlusDigestMismatch],
    [new ProtocolError('Legacy packet digest mismatch'), S7Consts.errS7CommPlusDigestMismatch],
    [new ProtocolError('invalid frame'), S7Consts.errIsoInvalidPDU],
    [new S7CommPlusTimeoutException('Read', 'plc', S7Consts.errCliJobTimeout, 'deadline'), S7Consts.errCliJobTimeout],
  ];
  for (const [error, expected] of cases) {
    const session = new NativeProtocolSession({ async exchange() { throw error; }, async send() { throw error; } });
    assert.equal(await session.sendFunction({}), expected); assert.equal(session.lastError, expected);
    assert.equal(await session.sendFunctionAndWait({}), expected); assert.equal(session.lastError, expected);
    assert.equal(await session.deleteObject(42), expected);
  }
  const timeout = Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' });
  const session = new NativeProtocolSession({ async exchange() { throw timeout; }, async send() { throw timeout; } });
  assert.equal(await session.sendFunction({}), S7Consts.errTCPSendTimeout);
  assert.equal(await session.sendFunctionAndWait({}), S7Consts.errTCPReceiveTimeout);
});
test('unknown protocol adapter failures preserve the exception and successful exchange clears lastError', async () => {
  const failure = new TypeError('invalid request'); let reject = true;
  const session = new NativeProtocolSession({ async exchange() { if (reject) throw failure; return new Reader(Buffer.from([2])); } });
  await assert.rejects(session.sendFunctionAndWait({}), error => error === failure);
  session.lastError = S7Consts.errTCPNotConnected; reject = false;
  assert.equal(await session.sendFunctionAndWait({}), 0); assert.equal(session.lastError, 0);
  assert.equal(session.receivedPdu.offset, 0);
});
test('raw receive queue matches C# FIFO, queued errors and timeout results', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'receiveChannel');
  assert.equal(vectors.length, 3);
  for (const vector of vectors) {
    const session = new NativeProtocolSession({});
    for (const hex of vector.inputs) session.enqueueReceivedPdu(Buffer.from(hex, 'hex'));
    if (vector.errorCode) session.publishReceiveError(vector.errorCode);
    for (const expected of vector.reads) {
      const received = await session.receiveNextS7plusPdu(1);
      assert.equal(received.result, expected.error); assert.equal(received.pdu?.buffer.toString('hex') ?? null, expected.pdu);
    }
  }
});
test('WaitForPdu waits for fresh data, records timeout and releases on dispatcher reset', async () => {
  const session = new NativeProtocolSession({ async exchange() { return new Reader(Buffer.from([2, 0x32])); } });
  await session.sendFunctionAndWait({}); await session.waitForPdu(1);
  assert.equal(session.lastError, S7Consts.errCliJobTimeout); assert.equal(session.receivedPdu.buffer.length, 0);
  const wait = session.waitForPdu(1000); assert.equal(session.tryReceiveRawPdu(Buffer.from([3, 0x32, 7])), true);
  await wait; assert.equal(session.lastError, 0); assert.equal(session.receivedPdu.buffer.toString('hex'), '033207');
  const interrupted = session.waitForPdu(60000); session.resetReceiveDispatcher(); await interrupted;
  assert.equal(session.lastError, S7Consts.errTCPNotConnected);
  session.enqueueReceivedPdu(Buffer.from([2, 0x32, 9])); await session.waitForPdu(1);
  assert.equal(session.lastError, 0); assert.equal(session.receivedPdu.buffer.toString('hex'), '023209');
});
test('raw receive close discards old queued data and fails future waits immediately', async () => {
  const session = new NativeProtocolSession({}); session.enqueueReceivedPdu(Buffer.from([2, 0x32])); session.resetNotifications();
  assert.deepEqual(await session.receiveNextS7plusPdu(60000), { result: S7Consts.errTCPNotConnected, pdu: null });
  session.enqueueReceivedPdu(Buffer.from([3, 0x32])); session.resetReceiveDispatcher();
  assert.equal((await session.receiveNextS7plusPdu(1)).result, S7Consts.errCliJobTimeout);
});
