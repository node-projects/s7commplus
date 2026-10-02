import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader } from '../dist/binary.js';
import { S7CommPlusClientOptions, S7CommPlusConnectionException } from '../dist/index.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { LegacyChallengeHandshake } from '../dist/internal/legacy-challenge-handshake.js';
import { EPublicKeyFamily } from '../dist/internal/legacy-blob-metadata.js';
import { S7Consts } from '../dist/net/errors.js';

test('legacy initialization validates C# CreateObject responses and accepts zero and single IDs', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyInitializationResponse');
  assert.equal(cases.length, 7);
  for (const vector of cases) {
    const session = new S7CommPlusProtocolSession(); let empty = 0, closes = 0;
    session.createTransport = () => ({ connect: async () => {}, sendEmptyDtData() { empty++; } });
    session.closeTransport = () => { closes++; return 0; };
    session.sendFunctionAndWait = async () => { session.receivedPdu = new Reader(Buffer.from(vector.responseHex, 'hex')); return 0; };
    session.disconnectProtocolTransport = () => { closes++; };
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc' });
    const code = await session.connectLegacyChallengeCore({ address: 'plc', port: 102, localTsap: 0x600, remoteTsap: options.remoteTsapBytes, connectTimeout: 5000 }, options, 1);
    assert.equal(code, vector.result, vector.mode);
    assert.equal(session.sessionId, vector.sessionId); assert.equal(session.sessionId2, vector.sessionId2);
    assert.equal(empty, 1); assert.equal(closes, 1);
  }
});

test('legacy authentication retains manual transport errors and bounds automatic attempts', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const create = vectors.find(v => v.kind === 'legacyInitializationResponse' && v.mode === 'valid').responseHex;
  const original = LegacyChallengeHandshake.tryParse;
  try {
    LegacyChallengeHandshake.tryParse = () => ({ sessionId: 42, fingerprint: '03', keyFamily: EPublicKeyFamily.PlcSim, authenticationFrameKind: 0 });
    for (const automatic of [false, true]) for (const mode of ['transport', 'nonzero', 'invalid', 'truncated']) {
      const session = new S7CommPlusProtocolSession({ readTimeout: 4321 });
      const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', requestTimeout: 2500,
        legacyPublicKeyId: automatic ? null : '0123456789abcdef', legacyPublicKeyFingerprintOverride: '03:key' });
      const budgets = [], restoredSocketBudgets = []; let exchanges = 0, closes = 0;
      const data = { keyFamily: EPublicKeyFamily.PlcSim, publicKey: Buffer.alloc(64), sessionKey: Buffer.alloc(24, 7), keyBlob: Buffer.alloc(32) };
      session.legacyChallenge.tryCreateLegacyAuthentication = () => data;
      session.createTransport = () => ({ connect: async () => {}, sendEmptyDtData() {}, setTransportTimeouts(...args) { restoredSocketBudgets.push(args); } });
      session.closeTransport = () => { closes++; return 0; };
      session.sendFunctionAndWait = async () => {
        budgets.push(session.readTimeout);
        if (++exchanges === 1) { session.receivedPdu = new Reader(Buffer.from(create, 'hex')); return 0; }
        if (mode === 'transport') return S7Consts.errTCPConnectionReset;
        const oracle = vectors.find(v => v.kind === 'legacyAuthenticationResponse' && v.mode === mode);
        session.receivedPdu = new Reader(Buffer.from(oracle.responseHex, 'hex')); return 0;
      };
      session.sendRawS7plusPduAndWait = () => session.sendFunctionAndWait();
      session.disconnectProtocolTransport = () => { closes++; };
      let failure, code;
      try { code = await session.connectLegacyChallengeCore({ address: 'plc', port: 102, localTsap: 0x600, remoteTsap: options.remoteTsapBytes, connectTimeout: 5000 }, options, 1); }
      catch (error) { failure = error; }
      if (mode === 'truncated') {
        const oracle = vectors.find(v => v.kind === 'legacyAuthenticationResponse' && v.mode === mode);
        assert.equal(failure.name, oracle.errorType); assert.equal(failure.message, oracle.message);
      } else assert.equal(code, mode === 'transport' && !automatic ? S7Consts.errTCPConnectionReset : S7Consts.errS7CommPlusLegacyAuthentication);
      assert.deepEqual(budgets, [2500, automatic ? 1000 : 2500]); assert.equal(session.readTimeout, 2500);
      assert.deepEqual(restoredSocketBudgets, automatic ? [[1000, 1000], ...(mode !== 'transport' ? [[2500, 2500]] : [])] : []);
      assert.deepEqual(data.sessionKey, Buffer.alloc(24)); assert.equal(closes, mode === 'truncated' ? 0 : 1);
    }
  } finally { LegacyChallengeHandshake.tryParse = original; }
});

test('legacy initial protocol and socket budgets match actual C# connection failures', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyConnectionBudget');
  assert.equal(cases.length, 9);
  for (const vector of cases) {
    const session = new S7CommPlusProtocolSession(), options = Object.assign(new S7CommPlusClientOptions(), {
      address: 'plc', connectTimeout: vector.connectTimeout, requestTimeout: vector.requestTimeout });
    let captured, during;
    session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = 'stale';
    session.createTransport = transport => {
      captured = transport.connectTimeout;
      return { connect: async () => { during = session.readTimeout; throw new S7CommPlusConnectionException('Connect', 'plc', vector.result, true, 'failed'); } };
    };
    session.closeTransport = () => 0;
    assert.equal(await session.connectLegacyChallengeCore({ address: 'plc', port: 102, localTsap: 0x600,
      remoteTsap: options.remoteTsapBytes, connectTimeout: vector.connectTimeout }, options, 1), vector.result);
    assert.equal(during, vector.protocol); assert.equal(session.readTimeout, vector.protocol);
    assert.equal(captured, vector.connect); assert.equal(captured, vector.receive); assert.equal(captured, vector.send);
    assert.equal(session.legacyChallenge.legacyAttemptedPublicKeyFingerprint, null);
  }
});

test('accepted legacy authentication restores the request budget before password login', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const create = vectors.find(v => v.kind === 'legacyInitializationResponse' && v.mode === 'valid');
  const accepted = vectors.find(v => v.kind === 'legacyAuthenticationResponse' && v.mode === 'valid');
  const original = LegacyChallengeHandshake.tryParse;
  try {
    LegacyChallengeHandshake.tryParse = () => ({ sessionId: 42, fingerprint: '03', keyFamily: EPublicKeyFamily.PlcSim, authenticationFrameKind: 0 });
    for (const automatic of [false, true]) for (const loginResult of [0, S7Consts.errCliFunctionRefused]) {
      const session = new S7CommPlusProtocolSession(), options = Object.assign(new S7CommPlusClientOptions(), {
        address: 'plc', connectTimeout: 5000, requestTimeout: 6000, password: 'password', username: 'user',
        legacyPublicKeyId: automatic ? null : '0123456789abcdef', legacyPublicKeyFingerprintOverride: '03:key' });
      const data = { keyFamily: EPublicKeyFamily.PlcSim, publicKey: Buffer.alloc(64), sessionKey: Buffer.alloc(24, 7), keyBlob: Buffer.alloc(32) };
      const budgets = [], socketBudgets = []; let exchanges = 0, closes = 0, refreshes = 0, installed;
      session.legacyChallenge.tryCreateLegacyAuthentication = () => data;
      session.createTransport = config => {
        assert.equal(config.connectTimeout, 6000);
        return { connect: async () => {}, sendEmptyDtData() {},
          setTransportTimeouts(...args) { socketBudgets.push(args); },
          setLegacySessionKey(key) { installed = key; } };
      };
      session.closeTransport = () => { closes++; return 0; };
      session.sendFunctionAndWait = async () => {
        budgets.push(session.readTimeout);
        session.receivedPdu = new Reader(Buffer.from(++exchanges === 1 ? create.responseHex : accepted.responseHex, 'hex'));
        return 0;
      };
      session.sendRawS7plusPduAndWait = () => session.sendFunctionAndWait();
      session.disconnectProtocolTransport = () => { closes++; };
      session.legitimate = async (version, password, username) => {
        assert.equal(password, 'password'); assert.equal(username, 'user');
        assert.equal(session.readTimeout, 6000); assert.equal(session.sessionId, 42);
        assert.equal(session.sequenceNumber, 2);
        return loginResult;
      };
      session.startLegacySessionKeyRefresh = () => { refreshes++; };
      const attempt = session.connectLegacyChallengeCore({ address: 'plc', port: 102, localTsap: 0x600,
        remoteTsap: options.remoteTsapBytes, connectTimeout: 5000 }, options, 1);
      assert.equal(await attempt, loginResult);
      assert.deepEqual(budgets, [4000, automatic ? 1000 : 4000]);
      assert.deepEqual(socketBudgets, automatic ? [[1000, 1000], [6000, 6000]] : []);
      assert.equal(session.readTimeout, 6000); assert.equal(installed, data.sessionKey);
      assert.equal(closes, loginResult === 0 ? 0 : 1); assert.equal(refreshes, loginResult === 0 ? 1 : 0);
      assert.deepEqual(data.sessionKey, Buffer.alloc(24, 7));
      session.clearSessionSecrets(); assert.deepEqual(data.sessionKey, Buffer.alloc(24));
    }
  } finally { LegacyChallengeHandshake.tryParse = original; }
});
