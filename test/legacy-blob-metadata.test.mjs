import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BlobMetadataWriter, KeyExtensions, SiemensCsiKeyFlags } from '../dist/internal/legacy-blob-metadata.js';
test('legacy authentication and legitimation metadata match C# for all public key families', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyBlobMetadata');
  assert.equal(vectors.length, 12);
  for (const v of vectors) {
    const publicKey = Buffer.from(Array.from({ length: 64 }, (_, i) => v.seed + i * 7));
    const symmetricKey = Buffer.from(Array.from({ length: 24 }, (_, i) => v.seed ^ i * 3));
    const metadata = Buffer.alloc(72, 0xa5), beefMetadata = Buffer.alloc(72, 0xa5);
    assert.equal(BlobMetadataWriter.writeMetadata(metadata, publicKey, symmetricKey, v.family), v.offset);
    BlobMetadataWriter.writeSeedBeefMetadata(beefMetadata, publicKey, v.family, symmetricKey);
    assert.equal(metadata.toString('hex'), v.metadata);
    assert.equal(beefMetadata.toString('hex'), v.beefMetadata);
    assert.equal(SiemensCsiKeyFlags.getSiemensFamilyName(v.family), v.name);
    // Hashing must use only the first 24 bytes, irrespective of the key family.
    const keyId = Buffer.alloc(8); KeyExtensions.deriveKeyId(publicKey.subarray(0, 24), keyId);
    assert.deepEqual(keyId, metadata.subarray(32, 40));
  }
});
test('legacy blob metadata rejects invalid families and short keys/buffers', () => {
  for (const family of [-1, 2, 4, 256]) {
    assert.throws(() => BlobMetadataWriter.getBlobLength(family), RangeError);
    assert.throws(() => BlobMetadataWriter.getEncryptedSeedLength(family), RangeError);
    assert.throws(() => BlobMetadataWriter.getSymmetricKeyFlagsLegitimation(family), RangeError);
    assert.equal(SiemensCsiKeyFlags.getSiemensFamilyName(family), `UnknownKeyFamily(${family})`);
  }
  assert.throws(() => BlobMetadataWriter.writeMetadata(Buffer.alloc(48), Buffer.alloc(39), Buffer.alloc(24), 0), RangeError);
  assert.throws(() => BlobMetadataWriter.writeMetadata(Buffer.alloc(48), Buffer.alloc(63), Buffer.alloc(24), 3), RangeError);
  assert.throws(() => KeyExtensions.deriveKeyId(Buffer.alloc(23), Buffer.alloc(8)), RangeError);
  assert.throws(() => KeyExtensions.deriveKeyId(Buffer.alloc(24), Buffer.alloc(7)), RangeError);
});
