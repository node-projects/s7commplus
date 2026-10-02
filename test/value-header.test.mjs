import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PValue, decodeValue, encodeValue, Reader, Writer } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('value headers retain C# reserved-byte, collection-priority and unsupported/truncated diagnostics', () => {
  const cases = vectors.filter(v => v.kind === 'valueHeader'); assert.equal(cases.length, 16640);
  for (const v of cases) for (const compatibility of [false, true]) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    let serialized = null, length = null, error;
    try {
      const decoded = compatibility ? decodeValue(reader, v.fixedWidth) : PValue.deserialize(reader, v.fixedWidth);
      const writer = new Writer();
      if (compatibility) { encodeValue(decoded, writer); length = writer.length; }
      else length = decoded.serialize(writer);
      serialized = writer.build().toString('hex');
    } catch (failure) { error = failure; }
    const label = `${compatibility}/${v.fixedWidth}/${v.hex}`;
    assert.equal(reader.offset, v.position, label); assert.equal(length, v.length, label);
    assert.equal(serialized, v.serialized, label);
    assert.equal(error?.name ?? null, v.errorType, label); assert.equal(error?.message ?? null, v.message, label);
  }
});
