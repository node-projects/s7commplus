import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DefaultPublicKeyStore, LegacyPublicKeyCatalog, UnknownPublicKeyException } from '../dist/internal/legacy-public-key-catalog.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('legacy public-key catalog and all bundled key bytes match C# embedded resources', () => {
  const store = new DefaultPublicKeyStore();
  const catalogs = vectors.filter(v => v.kind === 'legacyPublicKeyCatalog');
  assert.equal(catalogs.length, 10);
  for (const v of catalogs) assert.deepEqual(LegacyPublicKeyCatalog.getFingerprints(v.family), v.fingerprints);
  const keys = vectors.filter(v => v.kind === 'legacyPublicKey');
  assert.ok(keys.length > 30);
  for (const v of keys) {
    const destination = Buffer.alloc(256, 0xa5);
    store.readPublicKey(destination, v.fingerprint);
    assert.equal(destination.toString('hex'), v.bytes, v.fingerprint);
    if (v.length === null) assert.throws(() => store.getPublicKeyLength(v.fingerprint), /Unsupported/);
    else assert.equal(store.getPublicKeyLength(v.fingerprint), v.length);
    assert.throws(() => store.readPublicKey(Buffer.alloc(1), v.fingerprint), /too short/);
    // Reading into caller memory cannot mutate the bundled source.
    destination.fill(0); store.readPublicKey(destination, v.fingerprint);
    assert.equal(destination.subarray(0, 32).toString('hex'), v.bytes.slice(0, 64));
  }
});
test('legacy key lookup preserves case-sensitive resource lookup and fingerprint slicing', () => {
  const store = new DefaultPublicKeyStore(), destination = Buffer.alloc(256);
  assert.throws(() => store.readPublicKey(destination, '00:unknown'), UnknownPublicKeyException);
  assert.throws(() => store.getPublicKeyLength(' '), /two-digit/);
  const fingerprint = LegacyPublicKeyCatalog.getFingerprints('00')[0];
  assert.throws(() => store.readPublicKey(destination, fingerprint.toLowerCase()), UnknownPublicKeyException);
  store.readPublicKey(destination, fingerprint.replace(':', '!'));
  const reference = Buffer.alloc(256); store.readPublicKey(reference, fingerprint);
  assert.deepEqual(destination, reference);
});
