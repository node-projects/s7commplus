import test from 'node:test';
import assert from 'node:assert/strict';
import { S7CommPlusClientOptions, S7CommPlusError, S7CommPlusConnectionException } from '../dist/index.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7Consts } from '../dist/net/errors.js';

const transport = { address: 'plc', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 };
const rejected = typed => typed
  ? new S7CommPlusConnectionException('Connect', 'plc:102', S7Consts.errS7CommPlusLegacyAuthentication, false, 'rejected')
  : new S7CommPlusError('rejected', 'connect', 'plc', BigInt(S7Consts.errS7CommPlusLegacyAuthentication));

test('cached legacy key rediscovery follows C# whitespace and numeric authentication statuses', async () => {
  // C# String.IsNullOrWhiteSpace includes U+0085 and excludes U+FEFF.
  for (const [fingerprint, cached] of [[null, false], ['', false], [' \t', false], ['\u0085', false], ['\uFEFF', true], ['03:key', true]]) {
    for (const typed of [false, true]) {
      const session = new S7CommPlusProtocolSession();
      const messages = [];
      const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', legacyPublicKeyFingerprintOverride: fingerprint,
        logger: { log(...args) { messages.push(args); } } });
      const seen = [];
      session.connectLegacyChallengeCore = async (_transport, candidate, role) => {
        seen.push([candidate.legacyPublicKeyFingerprintOverride, role]);
        return seen.length === 1 ? S7Consts.errS7CommPlusLegacyAuthentication : 0;
      };
      const invoke = () => session.connectLegacyChallengeWithPublicKeyFallback(transport, options, 1);
      if (cached) {
        await invoke(); assert.deepEqual(seen, [[fingerprint, 1], [null, 1]]);
        assert.equal(options.legacyPublicKeyFingerprintOverride, null);
        assert.deepEqual(messages, [['debug', `Cached legacy S7CommPlus public key ${fingerprint} was rejected by PLC plc:102; rediscovering a compatible key.`]]);
      } else {
        assert.equal(await invoke(), S7Consts.errS7CommPlusLegacyAuthentication);
        assert.deepEqual(seen, [[fingerprint, 1]]);
        assert.equal(options.legacyPublicKeyFingerprintOverride, fingerprint);
      }
    }
  }
});

test('legacy role fallback retains original options and caches discovered keys using C# whitespace', async () => {
  for (const [keyId, automatic] of [[null, true], ['', true], ['\u0085', true], ['\uFEFF', false], ['0123456789abcdef', false]]) {
    for (const typed of [false, true]) {
      const session = new S7CommPlusProtocolSession();
      const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', legacyPublicKeyId: keyId });
      const roles = [];
      session.connectLegacyChallengeWithPublicKeyFallback = async (_transport, candidate, role) => {
        assert.equal(candidate, options); roles.push(role);
        if (roles.length === 1) return S7Consts.errS7CommPlusLegacyAuthentication;
        session.legacyChallenge.legacyAttemptedPublicKeyFingerprint = '03:discovered';
        return 0;
      };
      await session.connectLegacyChallenge(transport, options);
      assert.equal(roles.length, 2); assert.notEqual(roles[0], roles[1]);
      assert.equal(options.legacyPublicKeyFingerprintOverride, automatic ? '03:discovered' : null);
    }
  }
});

test('thrown authentication-code exceptions retain identity without cached-key, catalog or role fallback', async () => {
  for (const cached of [false, true]) for (const typed of [false, true]) {
    const session = new S7CommPlusProtocolSession(), error = rejected(typed); let attempts = 0;
    const options = Object.assign(new S7CommPlusClientOptions(), { legacyPublicKeyFingerprintOverride: cached ? '03:key' : null });
    session.connectLegacyChallengeCore = async () => { attempts++; throw error; };
    await assert.rejects(session.connectLegacyChallenge(transport, options), failure => failure === error);
    assert.equal(attempts, 1); assert.equal(options.legacyPublicKeyFingerprintOverride, cached ? '03:key' : null);
  }
});

test('authentication rejects C# whitespace before key lookup and reports nonwhitespace lookup failures', () => {
  for (const [fingerprint, reportsFailure] of [['\u0085', false], ['\uFEFF', true]]) {
    const session = new S7CommPlusProtocolSession(), messages = [];
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', legacyPublicKeyFallbackEnabled: false,
      legacyPublicKeyFingerprintOverride: fingerprint, logger: { log(...args) { messages.push(args); } } });
    assert.equal(session.legacyChallenge.tryCreateLegacyAuthentication({ fingerprint: '03' }, options), null);
    assert.equal(messages.length, reportsFailure ? 2 : 1);
    assert.equal(session.legacyChallenge.legacyAttemptedPublicKeyFingerprint, reportsFailure ? fingerprint : null);
  }
});
