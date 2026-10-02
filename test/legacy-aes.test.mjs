import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HarpoAes, HarpoAesCtr } from '../dist/internal/legacy-aes.js';

test('legacy AES CTR and checksums match C# across IVs and fragmented plaintext', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyAesCtr');
  assert.equal(vectors.length, 144);
  for (const v of vectors) {
    const key = Buffer.from(Array.from({ length: 16 }, (_, i) => v.seed + i * 7));
    const iv = Buffer.from(Array.from({ length: v.ivLength }, (_, i) => v.seed ^ i * 3));
    const aes = new HarpoAesCtr(key); aes.init(iv);
    for (const [chunk, length] of v.chunks.entries()) {
      const input = Buffer.from(Array.from({ length }, (_, i) => v.seed + chunk * 13 + i));
      const output = Buffer.alloc(length + 16, 0xa5);
      aes.encryptCtr(input, output);
      assert.equal(output.toString('hex'), v.encrypted[chunk], JSON.stringify({ seed: v.seed, iv: v.ivLength, chunks: v.chunks, chunk }));
    }
    const checksum = Buffer.alloc(16); assert.equal(aes.calculateChecksum(checksum), true);
    assert.equal(checksum.toString('hex'), v.checksum, JSON.stringify(v));
    aes.dispose(); assert.throws(() => aes.encryptEcb(Buffer.alloc(16), Buffer.alloc(16)), /disposed/);
  }
});

test('legacy AES validates buffers and supports in-place ECB with zero padding', () => {
  assert.throws(() => new HarpoAes(Buffer.alloc(24)), RangeError);
  const aes = new HarpoAes(Buffer.alloc(16));
  const destination = Buffer.alloc(20, 0xa5);
  aes.encryptEcb(Buffer.from([0]), destination);
  assert.equal(destination.toString('hex'), '66e94bd4ef8a2c3b884cfa59ca342b2ea5a5a5a5');
  const inPlace = Buffer.alloc(16); aes.encryptEcb(inPlace, inPlace);
  assert.deepEqual(inPlace, destination.subarray(0, 16));
  assert.throws(() => aes.encryptEcb(Buffer.alloc(17), Buffer.alloc(16)), RangeError);
  const ctr = new HarpoAesCtr(Buffer.alloc(16));
  assert.throws(() => ctr.init(Buffer.alloc(12)), RangeError);
  assert.throws(() => ctr.calculateChecksum(Buffer.alloc(17)), RangeError);
  assert.throws(() => ctr.calculateChecksum(Buffer.alloc(0)), RangeError);
  ctr.dispose(); aes.dispose();
});
