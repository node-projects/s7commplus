import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClientOptions } from '../dist/client-options.js';
import { S7CommPlusProtocolLegacyChallenge } from '../dist/internal/protocol-legacy-challenge.js';

test('legacy key selection state and diagnostics match actual C# authentication calls', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyAuthenticationSelection');
  assert.equal(vectors.length, 19);
  for (const v of vectors) {
    const messages = [];
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', port: 1102,
      legacyPublicKeyFallbackEnabled: v.fallback, legacyPublicKeyFingerprintOverride: v.fingerprintOverride,
      legacyPublicKeyId: v.keyId, logger: { log(level, message, error) { messages.push({ level, message, exception: error !== undefined }); } } });
    if (v.resolver === 'empty') options.legacyPublicKeyResolver = () => Buffer.alloc(0);
    if (v.resolver === 'bytes') options.legacyPublicKeyResolver = () => Buffer.alloc(64);
    if (v.resolver === 'throws') options.legacyPublicKeyResolver = () => { throw new Error('resolver failed'); };
    const helper = new S7CommPlusProtocolLegacyChallenge({}, () => {});
    const result = helper.tryCreateLegacyAuthentication({ fingerprint: v.fingerprint, keyFamily: 99, challenge: Buffer.alloc(20) }, options);
    assert.equal(result !== null, v.success, JSON.stringify(v));
    assert.equal(helper.legacyAttemptedPublicKeyFingerprint, v.attempted, JSON.stringify(v));
    assert.deepEqual(helper.legacyPublicKeyFallbackFingerprints, v.candidates, JSON.stringify(v));
    assert.deepEqual(messages, v.messages, JSON.stringify(v));
  }
});
