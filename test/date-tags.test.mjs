import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagDate, ItemAddress, ValueUInt, ValueWord, Writer } from '../dist/index.js';
test('DATE tag matches C# exact tick limits, calendar dates and day-count conversion', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'dateTag' || v.kind === 'dateTagRead');
  assert.equal(vectors.length, 30);
  for (const v of vectors) {
    const tag = new PlcTagDate('Test', new ItemAddress(), 123);
    if (v.kind === 'dateTag') {
      if (v.valid) tag.value = BigInt(v.ticks); else assert.throws(() => { tag.value = BigInt(v.ticks); });
      const writer = new Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
    } else {
      tag.processReadResult(v.mode === 'good' ? new ValueUInt(v.days) : v.mode === 'wrong' ? new ValueWord(v.days) : null, v.mode === 'error' ? 123n : 0n);
      assert.equal(tag.quality, v.quality);
    }
    assert.equal(tag.value, BigInt(v.stored)); assert.equal(tag.toString(), v.diagnostic);
  }
});
