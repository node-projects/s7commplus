import test from 'node:test';
import assert from 'node:assert/strict';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions, ProtocolError, ValueStruct, Functioncode, Opcode, Writer } from '../dist/index.js';
import { frames } from '../dist/protocol.js';
import { LegacyServerSessionRole } from '../dist/internal/legacy-challenge-handshake.js';
import { S7Consts } from '../dist/net/errors.js';

const transportOptions = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 };
function options(remoteTsap = 'SIMATIC-ROOT-HMI') { const value = new S7CommPlusClientOptions(); value.address = 'plc'; value.remoteTsap = remoteTsap; return value; }

test('legacy renewal switches keys before queued responses are consumed only on matching authenticated success', async () => {
  for (const scenario of ['accepted', 'fragmented', 'timerStopped', 'unrelated', 'rejected', 'corrupt']) {
    const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
    const wire = session.createTransport(transportOptions), oldKey = Buffer.alloc(24, 1), newKey = Buffer.alloc(24, 0x42);
    try {
      session.legacyAuthentication = { sessionKey: Buffer.from(oldKey) };
      wire.setLegacySessionKey(oldKey);
      session.legacyChallenge.pendingRenewal = {
        request: { functionCode: Functioncode.SetVariable, sequenceNumber: 7 }, newSessionKey: newKey,
      };
      if (scenario === 'timerStopped') session.stopLegacySessionKeyRefresh();
      const seq = scenario === 'unrelated' ? 8 : 7;
      const response = new Writer().u8(Opcode.Response).u16(0).u16(Functioncode.SetVariable).u16(0)
        .u16(seq).u8(0).vlq(scenario === 'rejected' ? 1n : 0n, 64).vlq(seq + 2).build();
      const notification = Buffer.from([Opcode.Notification, 1, 2, 3]);
      const packet = (body, key) => frames(body, 3, 987, key)[0];
      wire.decode(packet(notification, oldKey));
      if (scenario === 'fragmented') {
        wire.decode(packet(response.subarray(0, 10), oldKey).subarray(0, -4));
        assert.deepEqual(session.legacyAuthentication.sessionKey, oldKey);
        wire.decode(packet(response.subarray(10), oldKey));
      } else {
        const reply = packet(response, oldKey);
        if (scenario === 'corrupt') reply[5] ^= 1;
        wire.decode(reply);
      }
      const switched = ['accepted', 'fragmented', 'timerStopped'].includes(scenario);
      wire.decode(packet(notification, switched ? newKey : oldKey));
      wire.decode(packet(notification, switched ? oldKey : newKey));
      const mismatch = S7Consts.errS7CommPlusDigestMismatch;
      for (const result of [0, scenario === 'corrupt' ? mismatch : 0, 0, mismatch])
        assert.equal((await session.receiveNextS7plusPdu(100)).result, result, scenario);
      assert.equal(session.legacyChallenge.hasPendingRenewal, !switched);
    } finally { session.closeTransport(); }
  }
});

test('legacy session owns the authentication service and keys, including digest version selection and cleanup', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  const challenge = session.legacyChallenge; assert.equal(session.legacyChallenge, challenge);
  assert.equal(session.legacyDigestActive, false); assert.equal(await session.renewLegacySessionKey(), S7Consts.errTCPNotConnected);
  const wire = session.createTransport(transportOptions), key = Buffer.alloc(24, 0x55);
  session.legacyAuthentication = { sessionKey: key, publicKey: Buffer.alloc(64), keyBlob: Buffer.alloc(216), keyFamily: 3 };
  session.setSessionIds(42, 43); session.serverSessionVersion = new ValueStruct(1); wire.setLegacySessionKey(key);
  assert.equal(session.legacyDigestActive, true); assert.equal(session.getSingleFramePayloadLimit(3), 954);
  const renewed = Buffer.alloc(24, 0x66); session.installLegacySessionKey(renewed);
  assert.deepEqual(key, Buffer.alloc(24)); assert.deepEqual(session.legacyAuthentication.sessionKey, renewed);
  assert.notEqual(session.legacyAuthentication.sessionKey, renewed); renewed.fill(0);
  const ownedKey = session.legacyAuthentication.sessionKey;
  const pendingKey = Buffer.alloc(24, 0x77);
  challenge.pendingRenewal = { request: { functionCode: Functioncode.SetVariable, sequenceNumber: 8 }, newSessionKey: pendingKey };
  await session.disconnectTransport(); assert.deepEqual(ownedKey, Buffer.alloc(24));
  assert.equal(challenge.hasPendingRenewal, false); assert.deepEqual(pendingKey, Buffer.alloc(24));
  assert.equal(session.legacyAuthentication, undefined); assert.equal(session.legacyDigestActive, false);
  assert.equal(session.sessionId, 0); assert.equal(session.serverSessionVersion, undefined); assert.equal(session.legacyChallenge, challenge);
});

test('legacy core resets the previous session and owns connection-failure cleanup without a public client', async () => {
  const failure = new Error('connection failed'), session = new NativeProtocolSession({ readTimeout: 100 });
  const key = Buffer.alloc(24, 0x55), secret = Buffer.alloc(32, 0x66);
  session.legacyAuthentication = { sessionKey: key, publicKey: Buffer.alloc(64), keyBlob: Buffer.alloc(216), keyFamily: 3 };
  session.omsSecret = secret; session.setSessionIds(42, 43); session.serverSessionVersion = new ValueStruct(1);
  const wire = session.createTransport(transportOptions); session.createTransport = () => wire;
  wire.connect = async () => {
    assert.equal(session.sessionId, 0); assert.equal(session.sessionId2, 0); assert.equal(session.legacyDigestActive, false);
    assert.equal(session.serverSessionVersion, undefined); assert.deepEqual(key, Buffer.alloc(24)); assert.deepEqual(secret, Buffer.alloc(32));
    throw failure;
  };
  let attempts = 0;
  await assert.rejects(session.connectLegacyChallengeCore(transportOptions, options(), LegacyServerSessionRole.Hmi, undefined, () => attempts++), error => error === failure);
  assert.equal(attempts, 1); assert.equal(session.isoTransport, undefined); assert.equal(session.hasExpectedResponse, false);
  assert.equal(wire.listenerCount('pdu'), 0); assert.equal(wire.listenerCount('failure'), 0);
  assert.equal((await session.receiveNextS7plusPdu(60000)).result, S7Consts.errTCPNotConnected);
});

test('legacy receive failure retains protocol key ownership until explicit cleanup', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }); const wire = session.createTransport(transportOptions), key = Buffer.alloc(24, 0x55);
  session.legacyAuthentication = { sessionKey: key, publicKey: Buffer.alloc(64), keyBlob: Buffer.alloc(216), keyFamily: 3 }; session.setSessionIds(42, 43);
  const waiting = session.waitForNotification(42, 60000); wire.emit('failure', new ProtocolError('bad digest'));
  assert.equal((await waiting).result, S7Consts.errIsoInvalidPDU); assert.deepEqual(key, Buffer.alloc(24, 0x55));
  assert.equal(session.legacyAuthentication.sessionKey, key); assert.equal(session.legacyDigestActive, true); assert.equal(session.isoTransport, wire);
  session.closeTransport(); assert.deepEqual(key, Buffer.alloc(24));
  assert.equal(session.legacyAuthentication, undefined); assert.equal(session.legacyDigestActive, false); assert.equal(session.isoTransport, undefined);
});

test('legacy authentication never escalates configured role or TSAP after a rejection', async () => {
  for (const remoteTsap of ['SIMATIC-ROOT-HMI', 'SIMATIC-ROOT-ES', 'CUSTOM']) for (const result of [S7Consts.errS7CommPlusLegacyAuthentication, S7Consts.errTCPConnectionReset]) {
    const session = new NativeProtocolSession({ readTimeout: 100 }), calls = [], configuration = options(remoteTsap);
    session.connectLegacyChallengeCore = async (wire, config, role) => { calls.push([wire.remoteTsap.toString(), role]); return result; };
    assert.equal(await session.connectLegacyChallenge({ ...transportOptions, remoteTsap: Buffer.from(remoteTsap) }, configuration), result);
    assert.deepEqual(calls, [[remoteTsap, LegacyServerSessionRole.Hmi]]);
  }
});

test('cached-key rejection clears the persistent override and rediscovery occurs before a role retry', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), configuration = options(), calls = [];
  configuration.legacyPublicKeyFingerprintOverride = '03:cached';
  session.connectLegacyChallengeCore = async (wire, config, role) => {
    calls.push([role, config.legacyPublicKeyFingerprintOverride]);
    if (calls.length === 1) return S7Consts.errS7CommPlusLegacyAuthentication; session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:replacement'; return 0;
  };
  await session.connectLegacyChallenge(transportOptions, configuration);
  assert.deepEqual(calls, [[LegacyServerSessionRole.Hmi, '03:cached'], [LegacyServerSessionRole.Hmi, null]]);
  assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:replacement');
});

test('catalog candidates retry within each role before changing role, and use detached option clones', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), configuration = options('SIMATIC-ROOT-ES'), calls = [], candidateOptions = [];
  const messages = []; configuration.logger = { log(...args) { messages.push(args); } };
  session.connectLegacyChallengeCore = async (wire, config, role) => {
    if (session.legacyChallenge.legacyPublicKeyFallbackFingerprints === null) session.legacyChallenge.legacyPublicKeyFallbackFingerprints = ['03:a', '03:b'];
    calls.push([role, config.legacyPublicKeyFingerprintOverride ?? '03:a']); candidateOptions.push(config);
    if (calls.length < 2) return S7Consts.errS7CommPlusLegacyAuthentication; session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:b'; return 0;
  };
  await session.connectLegacyChallenge({ ...transportOptions, remoteTsap: Buffer.from('SIMATIC-ROOT-ES') }, configuration);
  assert.deepEqual(calls, [[LegacyServerSessionRole.Hmi, '03:a'], [LegacyServerSessionRole.Hmi, '03:b']]);
  assert.equal(candidateOptions[0], configuration); assert.notEqual(candidateOptions[1], configuration);
  assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:b');
  const candidateMessage = ['debug', 'Legacy S7CommPlus public key 03:a was rejected by PLC plc:102; retrying candidate 2 of 2 on a fresh connection.'];
  assert.deepEqual(messages, [candidateMessage]);
});

test('explicit key resolvers are not replaced by an automatic cached fingerprint', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), configuration = options();
  configuration.legacyPublicKeyResolver = () => Buffer.alloc(64); configuration.legacyPublicKeyFingerprintOverride = '03:cached';
  session.connectLegacyChallengeCore = async () => { session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:other'; return 0; };
  await session.connectLegacyChallenge(transportOptions, configuration); assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:cached');
});
