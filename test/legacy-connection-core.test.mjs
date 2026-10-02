import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader } from '../dist/binary.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions, S7CommPlusConnectionException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

test('legacy core status, exact logs and partial state match unmodified C# across handshake stages and caller failures', async () => {
  const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_LEGACY_CONNECTION_CORE_VECTORS
    ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyConnectionCore');
  assert.equal(vectors.length, 37);
  for (const v of vectors) {
    const session = new S7CommPlusProtocolSession(), logs = [];
    const injection = v.typed ? new S7CommPlusConnectionException('Logger', 'retained', S7Consts.errS7CommPlusLegacyAuthentication, true, 'Logger failure.')
      : Object.assign(new Error('Logger failure.'), { name: 'InvalidOperationException' });
    const options = Object.assign(new S7CommPlusClientOptions(), { address: '127.0.0.1', port: 1102,
      connectTimeout: 5000, requestTimeout: 2500, legacySessionKeyRefreshEnabled: false,
      legacyPublicKeyFingerprintOverride: v.initialFingerprint,
      legacyPublicKeyResolver: ['unknownKey', 'cachedRediscovery', 'catalogRetry'].includes(v.shape) ? null : () => Buffer.from(v.publicKeyHex, 'hex'),
      logger: { log(level, text, error) {
        const message = text.replace('127.0.0.1:1102', '127.0.0.1:<port>').replace(/established in \d+ ms\./, 'established in <elapsed> ms.');
        logs.push({ level, message, error: error?.message ?? null }); if (logs.length === v.throwAt) throw injection;
      } } });
    const wire = { isConnected: false, async connect() { this.isConnected = true; }, sendEmptyDtData() {},
      close() { this.isConnected = false; }, removeAllListeners() {}, setTransportTimeouts() {}, setLegacySessionKey() {} };
    session.createTransport = () => { session.wireTransport = wire; return wire; };
    session.sendFunctionAndWait = async request => {
      session.prepareRequest(request); session.receivedPdu = new Reader(Buffer.from(v.createHex, 'hex'));
      // The source expected-response loop discards mismatched function codes.
      return v.shape === 'createFunction' ? S7Consts.errCliJobTimeout : 0;
    };
    let authenticationAttempts = 0;
    session.sendRawS7plusPduAndWait = async () => {
      session.receivedPdu = new Reader(Buffer.from(++authenticationAttempts <= v.rejectedAttempts ? v.rejectedAuthHex : v.authHex, 'hex')); return 0;
    };
    let result = null, failure;
    try {
      const transport = { address: options.address, port: options.port, localTsap: options.localTsap, remoteTsap: options.remoteTsapBytes, connectTimeout: 5000 };
      result = v.rejectedAttempts === 0 ? await session.connectLegacyChallengeCore(transport, options, 1) : await session.connectLegacyChallenge(transport, options);
    }
    catch (error) { failure = error; }
    const actual = { result, connected: session.isConnected, sessionId: session.sessionId, sessionId2: session.sessionId2,
      sequence: session.sequenceNumber, integrity: session.integrityId, digest: session.legacyDigestActive,
      version: session.serverSessionVersion !== undefined, readTimeout: session.readTimeout, logs,
      attemptedFingerprint: session.legacyChallenge.legacyAttemptedPublicKeyFingerprint,
      cachedFingerprint: options.legacyPublicKeyFingerprintOverride,
      candidates: session.legacyChallenge.legacyPublicKeyFallbackFingerprints, authenticationAttempts,
      fault: failure ? { type: failure.name, message: failure.message, code: failure.errorCode ?? null, operation: failure.operation ?? null } : null,
      retained: failure === injection };
    assert.deepEqual(actual, Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'shape', 'throwAt', 'typed', 'createHex', 'authHex', 'publicKeyHex', 'rejectedAttempts', 'initialFingerprint', 'rejectedAuthHex'].includes(key))),
      `${v.shape}:${v.throwAt}:${v.typed}`);
    session.clearSessionSecrets();
  }
});

test('legacy raw authentication send preserves its serialized sequence and accepts the next PDU without expected-function matching', async () => {
  const session = new S7CommPlusProtocolSession(); const payload = Buffer.from([0x31, 0, 0, 1]);
  session.resetRequestCounters(1); const calls = [];
  session.wireTransport = { send(bytes, version, reportFailure) {
    calls.push([Buffer.from(bytes), version, reportFailure]);
    session.dispatchReceivedPdu(Buffer.from([2, 0x32, 0, 0, 0, 0, 0, 0, 0, 55, 0x34, 0]));
  } };
  assert.equal(await session.sendRawS7plusPduAndWait(payload, 3, 2, 1000), 0);
  assert.equal(session.sequenceNumber, 1); assert.equal(session.receivedPdu.buffer[9], 55);
  assert.deepEqual(calls, [[payload.subarray(0, 3), 2, false]]);
});

test('a late legacy raw send cannot consume or publish a replacement session response', async () => {
  for (const fail of [false, true]) {
    const session = new S7CommPlusProtocolSession(); let resume;
    const original = { send() { return new Promise((resolve, reject) => { resume = () => fail ? reject(new Error('Old send failure')) : resolve(); }); } };
    session.wireTransport = original; const old = session.sendRawS7plusPduAndWait(Buffer.from([1]), 1, 2, 1000);
    session.resetReceiveDispatcher(); session.wireTransport = {};
    session.lastError = 123; session.receivedPdu = new Reader(Buffer.from([88]));
    session.enqueueReceivedPdu(Buffer.from([99])); resume();
    await assert.rejects(old, error => /Old send failure|Connection replaced/.test(error.message));
    assert.equal(session.lastError, 123); assert.equal(session.receivedPdu.buffer[0], 88);
    assert.equal(session.tryDequeueReceivedPdu().pdu.buffer[0], 99);
  }
});
