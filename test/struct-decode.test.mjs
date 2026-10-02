import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PValue, Reader, Writer, ValueStructArray } from '../dist/index.js';

test('Struct scalar and array decoding matches C# nested, packed and short payloads', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'structDecode');
  assert.ok(vectors.length > 250);
  for (const vector of vectors) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    const description = `${vector.name}/${vector.fixedWidth}/${vector.hex}`;
    const decode = () => {
      const value = PValue.deserialize(reader, vector.fixedWidth);
      const structs = value instanceof ValueStructArray ? value.getValue() : [value];
      assert.deepEqual(structs.map(item => item.toString().replaceAll('\r\n', '\n')), vector.diagnostics, description);
      const output = new Writer(); value.serialize(output);
      return output.build().toString('hex');
    };
    if (vector.rejected) assert.throws(decode, description);
    else assert.equal(decode(), vector.encoded, description);
    assert.equal(reader.offset, vector.position, description);
  }
});
