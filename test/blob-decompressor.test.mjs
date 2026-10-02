import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { BlobDecompressor } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('blob decompression matches C# for all dictionaries, prefixes, truncations and checksum corruption', () => {
  const decoder = new BlobDecompressor();
  const cases = vectors.filter(v => v.kind === 'blobDecompress'); assert.equal(cases.length, 220);
  for (const v of cases) {
    const call = () => decoder.decompress(Buffer.from(v.hex, 'hex'), v.offset);
    if (v.error) assert.throws(call); else assert.equal(call(), v.result);
  }
});
test('blob decoder validates offsets and rejects unknown dictionaries without masking empty valid data', () => {
  const decoder = new BlobDecompressor();
  assert.throws(() => decoder.decompress(null, 0), TypeError);
  for (const offset of [-1, 0, 1]) assert.throws(() => decoder.decompress(Buffer.alloc(0), offset), RangeError);
  const data = deflateSync(Buffer.from('example'), { dictionary: Buffer.from('unknown dictionary') });
  assert.throws(() => decoder.decompress(data, 0));
  assert.equal(decoder.decompress(deflateSync(Buffer.alloc(0)), 0), '');
});
