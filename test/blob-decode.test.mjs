import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PValue, Reader, Writer } from '../dist/index.js';

test('Blob scalar, address-array and sparse decoders match C# at every payload prefix', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'blobDecode');
  assert.equal(vectors.length, 1160);
  for (const vector of vectors) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    const description = `${vector.name}/${vector.fixedWidth}/${vector.hex}`;
    const decode = () => {
      const value = PValue.deserialize(reader, vector.fixedWidth);
      assert.equal(value.toString(), vector.diagnostic, description);
      if (vector.hasBlobType !== null) {
        assert.equal(value.hasBlobType, vector.hasBlobType, description);
        assert.equal(value.blobType, vector.blobType, description);
      }
      const output = new Writer(); value.serialize(output);
      return output.build().toString('hex');
    };
    if (vector.rejected) {
      assert.throws(decode, error => error.name === vector.errorType && error.message === vector.message, description);
    } else assert.equal(decode(), vector.encoded, description);
    assert.equal(reader.offset, vector.position, description);
  }
});
