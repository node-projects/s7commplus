import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RealPlcAuthenticator } from '../dist/internal/legacy-real-plc-authenticator.js';
import { Transform7Data } from '../dist/internal/legacy-monoliths/transform7-data.js';
import { LegacyAuthenticationScheme, LegitimateScheme } from '../dist/internal/legacy-authentication-scheme.js';
import { createHash } from 'node:crypto';
test('PLCSIM authentication/session keys and fragmented password legitimation match C#', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyPlcSimScheme');
  assert.equal(vectors.length, 2);
  for (const v of vectors) {
    const random = () => { let i = 0; return buffer => buffer.fill([0x33, 0x44, 0x55, 0x66][i++ % 4]); };
    const blob = Buffer.alloc(220, 0xa5), sessionKey = Buffer.alloc(24), legitimation = Buffer.alloc(288, 0xa5);
    const challenge = Buffer.from(Array.from({ length: 20 }, (_, i) => i * 7)), publicKey = Buffer.from(v.publicKey, 'hex');
    LegacyAuthenticationScheme.authenticate(blob, sessionKey, challenge, publicKey, 3, random());
    assert.equal(blob.toString('hex'), v.blob); assert.equal(sessionKey.toString('hex'), v.sessionKey);
    LegitimateScheme.solveLegitimateChallengePlcSim(legitimation, challenge, publicKey, sessionKey, v.password, random());
    assert.equal(legitimation.toString('hex'), v.legitimation);
    const hash = createHash('sha1').update(v.password).digest(), original = Buffer.from(hash), hashed = Buffer.alloc(288, 0xa5);
    LegitimateScheme.solveLegitimateChallengePlcSim(hashed, challenge, publicKey, sessionKey, hash, random());
    assert.deepEqual(hashed, legitimation); assert.deepEqual(hash, original);
  }
});
test('real-PLC authentication/session keys and password legitimation match complete C# messages', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyRealPlcScheme');
  assert.equal(vectors.length, 4);
  for (const v of vectors) {
    const random = () => { let i = 0; return buffer => buffer.fill([0x33, 0x44, 0x55, 0x66][i++ % 4]); };
    const blob = Buffer.alloc(184, 0xa5), sessionKey = Buffer.alloc(24), legitimation = Buffer.alloc(252, 0xa5);
    const challenge = Buffer.from(Array.from({ length: 20 }, (_, i) => i * 7)), publicKey = Transform7Data.data.subarray(0xd8);
    LegacyAuthenticationScheme.authenticate(blob, sessionKey, challenge, publicKey, v.family, random());
    assert.equal(blob.toString('hex'), v.blob); assert.equal(sessionKey.toString('hex'), v.sessionKey);
    LegitimateScheme.solveLegitimateChallengeRealPlc(legitimation, challenge, publicKey, v.family, sessionKey, v.password, random());
    assert.equal(legitimation.toString('hex'), v.legitimation);
    const hash = createHash('sha1').update(v.password).digest(), original = Buffer.from(hash);
    const hashed = Buffer.alloc(252, 0xa5);
    LegitimateScheme.solveLegitimateChallengeRealPlc(hashed, challenge, publicKey, v.family, sessionKey, hash, random());
    assert.deepEqual(hashed, legitimation); assert.deepEqual(hash, original);
  }
});
test('real-PLC authenticator matches complete C# blobs with generated and supplied keys', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyAuthenticator');
  assert.equal(vectors.length, 4);
  for (const v of vectors) {
    const key1 = v.length === 0 ? Buffer.alloc(0) : Buffer.from(Array.from({ length: 24 }, (_, i) => i));
    const key2 = Buffer.from(Array.from({ length: v.length }, (_, i) => 255 - i));
    let randomIndex = 0;
    const auth = new RealPlcAuthenticator(key1, key2, buffer => buffer.fill([0x33, 0x44, 0x55, 0x66][randomIndex++ % 4]));
    const blob = Buffer.alloc(256, 0xa5), publicKey = Transform7Data.data.subarray(0xd8);
    const challenge = Buffer.from(Array.from({ length: 20 }, (_, i) => i * 7));
    let offset = auth.writeMetadata(blob, publicKey, 0);
    offset += auth.writeSeed(blob.subarray(offset), publicKey);
    offset += auth.encryptFullBlocks(blob.subarray(offset), challenge);
    offset += auth.encryptFinalBlock(blob.subarray(offset));
    assert.equal(offset, v.offset); assert.equal(blob.toString('hex'), v.blob, `blob/${v.length}`);
    const extracted = Buffer.alloc(Math.max(v.length, 24)); auth.extractKey2(extracted);
    assert.equal(extracted.toString('hex'), v.extracted);
    auth.dispose(); assert.throws(() => auth.extractKey2(extracted), /disposed/);
  }
});
