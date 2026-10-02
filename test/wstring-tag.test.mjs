import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagWString, ItemAddress, ValueUIntArray, Writer } from '../dist/index.js';
test('WSTRING tag matches C# UTF-16 lengths, malformed input and serialization', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind.startsWith('wstringTag'));
  assert.equal(vectors.length, 31);
  for (const v of vectors) {
    const tag = new PlcTagWString('Test', new ItemAddress('52.1'), 123, v.max ?? 254);
    if (v.kind === 'wstringTagRead') {
      const read = () => tag.processReadResult(new ValueUIntArray(v.words), 0n);
      if (v.threw) assert.throws(read); else read();
    } else {
      if (v.valid) {
        tag.value = v.text;
        const writer = new Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
        tag.processReadResult(tag.getWriteValue(), 0n);
      } else assert.throws(() => { tag.value = v.text; });
      assert.equal(tag.toString(), v.diagnostic);
    }
    assert.equal(tag.value, v.value); assert.equal(tag.quality, v.quality);
  }
  const tag = new PlcTagWString('Test', new ItemAddress(), 123);
  assert.throws(() => tag.getWriteValue()); assert.throws(() => { tag.value = null; });
  tag.processReadResult(null, 5n); assert.equal(tag.quality, 0); assert.equal(tag.lastReadError, 5n);
});
