import { serializerValue } from './serializer-value.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Writer } from '../dist/index.js';
import { toProtocolValue } from '../dist/core/value-conversion.js';
test('compatibility values convert to protocol classes without changing C# outbound bytes', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'value');
  assert.ok(vectors.length > 30);
  for (const vector of vectors) {
    const input = serializerValue(vector);
    const converted = toProtocolValue(input), writer = new Writer();
    converted.serialize(writer);
    assert.equal(writer.build().toString('hex'), vector.hex, vector.input);
  }
});
