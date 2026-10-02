import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagS5Time, ItemAddress, ValueWord, ValueDInt, Writer } from '../dist/index.js';
test('S5TIME matches C# BCD decoding, reserved bits, bounds and write normalization', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 's5TimeTag');
  assert.equal(vectors.length, 224);
  for (const v of vectors) {
    const tag = new PlcTagS5Time('Test', new ItemAddress(), 123); tag.timeValue = 123; tag.timeBase = 2;
    const read = () => tag.processReadResult(new ValueWord(v.raw), 0n);
    if (v.threw) assert.throws(read); else read();
    assert.equal(tag.timeValue, v.timeValue); assert.equal(tag.timeBase, v.timeBase); assert.equal(tag.quality, v.quality);
    assert.equal(tag.toString(), v.diagnostic);
    const writer = new Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
  }
  const tag = new PlcTagS5Time('Test', new ItemAddress(), 123);
  for (const value of [-1, 1000]) assert.throws(() => { tag.timeValue = value; });
  for (const value of [-1, 4]) assert.throws(() => { tag.timeBase = value; });
  tag.processReadResult(new ValueDInt(42), 0n); assert.equal(tag.quality, 0);
  tag.processReadResult(null, 7n); assert.equal(tag.lastReadError, 7n);
});
