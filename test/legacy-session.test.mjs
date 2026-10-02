import test from 'node:test';
import assert from 'node:assert/strict';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions, ProtocolError, ValueStruct } from '../dist/index.js';
import { LegacyServerSessionRole } from '../dist/internal/legacy-challenge-handshake.js';
import { S7Consts } from '../dist/net/errors.js';

const transportOptions = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 };
function options(remoteTsap = 'SIMATIC-ROOT-HMI') { const value = new S7CommPlusClientOptions(); value.address = 'plc'; value.remoteTsap = remoteTsap; return value; }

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
  await session.disconnectTransport(); assert.deepEqual(ownedKey, Buffer.alloc(24));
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
  await assert.rejects(session.connectLegacyChallengeCore(transportOptions, options(), LegacyServerSessionRole.EngineeringSystem, undefined, () => attempts++), error => error === failure);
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

test('legacy role and alternate-TSAP retry order follows C# and caches a successful automatic key', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), configuration = options(), calls = [];
  session.connectLegacyChallengeCore = async (wire, config, role) => {
    calls.push([wire.remoteTsap.toString(), role]);
    if (calls.length < 4) return S7Consts.errS7CommPlusLegacyAuthentication; session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:chosen'; return 0;
  };
  await session.connectLegacyChallenge(transportOptions, configuration);
  assert.deepEqual(calls, [['SIMATIC-ROOT-HMI', LegacyServerSessionRole.EngineeringSystem], ['SIMATIC-ROOT-HMI', LegacyServerSessionRole.Hmi],
    ['SIMATIC-ROOT-ES', LegacyServerSessionRole.EngineeringSystem], ['SIMATIC-ROOT-ES', LegacyServerSessionRole.Hmi]]);
  assert.equal(configuration.remoteTsap, 'SIMATIC-ROOT-HMI'); assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:chosen');
});

test('non-authentication errors skip role retry but still try the alternate HMI TSAP as in C#', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), calls = [];
  session.connectLegacyChallengeCore = async (wire, config, role) => {
    calls.push([wire.remoteTsap.toString(), role]); return calls.length === 1 ? S7Consts.errTCPConnectionReset : 0;
  };
  await session.connectLegacyChallenge(transportOptions, options());
  assert.deepEqual(calls, [['SIMATIC-ROOT-HMI', LegacyServerSessionRole.EngineeringSystem], ['SIMATIC-ROOT-ES', LegacyServerSessionRole.EngineeringSystem]]);
  for (const remoteTsap of ['SIMATIC-ROOT-ES', 'CUSTOM']) {
    calls.length = 0;
    assert.equal(await session.connectLegacyChallenge({ ...transportOptions, remoteTsap: Buffer.from(remoteTsap) }, options(remoteTsap)), S7Consts.errTCPConnectionReset);
    assert.deepEqual(calls, [[remoteTsap, LegacyServerSessionRole.EngineeringSystem]]);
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
  assert.deepEqual(calls, [[LegacyServerSessionRole.EngineeringSystem, '03:cached'], [LegacyServerSessionRole.EngineeringSystem, null]]);
  assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:replacement');
});

test('catalog candidates retry within each role before changing role, and use detached option clones', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), configuration = options('SIMATIC-ROOT-ES'), calls = [], candidateOptions = [];
  const messages = []; configuration.logger = { log(...args) { messages.push(args); } };
  session.connectLegacyChallengeCore = async (wire, config, role) => {
    if (session.legacyChallenge.legacyPublicKeyFallbackFingerprints === null) session.legacyChallenge.legacyPublicKeyFallbackFingerprints = ['03:a', '03:b'];
    calls.push([role, config.legacyPublicKeyFingerprintOverride ?? '03:a']); candidateOptions.push(config);
    if (calls.length < 4) return S7Consts.errS7CommPlusLegacyAuthentication; session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:b'; return 0;
  };
  await session.connectLegacyChallenge({ ...transportOptions, remoteTsap: Buffer.from('SIMATIC-ROOT-ES') }, configuration);
  assert.deepEqual(calls, [[LegacyServerSessionRole.EngineeringSystem, '03:a'], [LegacyServerSessionRole.EngineeringSystem, '03:b'],
    [LegacyServerSessionRole.Hmi, '03:a'], [LegacyServerSessionRole.Hmi, '03:b']]);
  assert.equal(candidateOptions[0], configuration); assert.notEqual(candidateOptions[1], configuration); assert.notEqual(candidateOptions[2], configuration);
  assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:b');
  const candidateMessage = ['debug', 'Legacy S7CommPlus public key 03:a was rejected by PLC plc:102; retrying candidate 2 of 2 on a fresh connection.'];
  assert.deepEqual(messages, [candidateMessage,
    ['debug', 'Legacy S7CommPlus ES session role was rejected by PLC plc:102; retrying HMI session role.'], candidateMessage]);
});

test('explicit key resolvers are not replaced by an automatic cached fingerprint', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }), configuration = options();
  configuration.legacyPublicKeyResolver = () => Buffer.alloc(64); configuration.legacyPublicKeyFingerprintOverride = '03:cached';
  session.connectLegacyChallengeCore = async () => { session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:other'; return 0; };
  await session.connectLegacyChallenge(transportOptions, configuration); assert.equal(configuration.legacyPublicKeyFingerprintOverride, '03:cached');
});
