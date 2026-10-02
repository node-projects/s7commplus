import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HarpoPacketDigest, KeyUtilities } from '../dist/internal/legacy-crypto.js';
import { HarpoFingerprint } from '../dist/internal/legacy-fingerprint.js';
test('native challenge fingerprint and session key match HarpoS7 over 256 challenges', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyFingerprint'); assert.equal(cases.length, 256);
  for (const v of cases) {
    const challenge = Buffer.from(Array.from({ length: 20 }, (_, i) => v.seed + i * 17));
    const key = Buffer.from(Array.from({ length: 28 }, (_, i) => v.seed ^ i));
    const fingerprint = Buffer.alloc(12, 0xa5), sessionKey = Buffer.alloc(28);
    HarpoFingerprint.fingerprintChallenge(fingerprint, challenge);
    KeyUtilities.deriveSessionKey(sessionKey, key, challenge);
    assert.equal(fingerprint.toString('hex'), v.fingerprint, `fingerprint ${v.seed}`);
    assert.equal(sessionKey.toString('hex'), v.sessionKey, `session key ${v.seed}`);
    const truncated = Buffer.alloc(8); HarpoFingerprint.fingerprintChallenge(truncated, challenge.subarray(0, 18));
    assert.deepEqual(truncated, fingerprint.subarray(0, 8));
  }
  assert.throws(() => HarpoFingerprint.fingerprintChallenge(Buffer.alloc(7), Buffer.alloc(20)), RangeError);
  assert.throws(() => HarpoFingerprint.fingerprintChallenge(Buffer.alloc(8), Buffer.alloc(17)), RangeError);
  assert.throws(() => KeyUtilities.deriveSessionKey(Buffer.alloc(23), Buffer.alloc(24), Buffer.alloc(20)), RangeError);
});
test('native legacy packet digest and key derivations match pinned HarpoS7', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyCrypto'); assert.equal(cases.length, 4);
  for (const v of cases) {
    const key = Buffer.from(Array.from({ length: 24 }, (_, i) => v.seed + i)), data = Buffer.from(Array.from({ length: 137 }, (_, i) => v.seed ^ i));
    const digest = Buffer.alloc(40), challenge = Buffer.alloc(20), legitimation = Buffer.alloc(30), seedKey = Buffer.alloc(50);
    HarpoPacketDigest.calculateDigest(digest, data, key); KeyUtilities.deriveChallengeEncryptionKey(challenge, key);
    KeyUtilities.deriveLegitimationChallengeKey(legitimation, key); KeyUtilities.deriveSeedEncryptionKeyAndIv(seedKey, data, data.subarray(32));
    for (const [name, result] of Object.entries({ digest, challenge, legitimation, seedKey })) assert.equal(result.toString('hex'), v[name]);
    assert.throws(() => HarpoPacketDigest.calculateDigest(Buffer.alloc(31), data, key), RangeError);
    assert.throws(() => KeyUtilities.deriveLegitimationChallengeKey(legitimation, Buffer.alloc(25)), RangeError);
  }
});
