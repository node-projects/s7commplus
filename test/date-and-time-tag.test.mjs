import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagDateAndTime, ItemAddress, ValueUSIntArray, Writer } from '../dist/index.js';
test('DATE_AND_TIME matches C# BCD fields, year window, invalid calendars and millisecond overflow', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'dateAndTimeTag');
  assert.equal(vectors.length, 13);
  for (const v of vectors) {
    const tag = new PlcTagDateAndTime('Test', new ItemAddress(), 123);
    const read = () => tag.processReadResult(new ValueUSIntArray(v.bytes), 0n);
    if (v.threw) assert.throws(read); else read();
    assert.equal(tag.value, BigInt(v.ticks)); assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
    const writer = new Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
  }
  const tag = new PlcTagDateAndTime('Test', new ItemAddress(), 123), lower = tag.value;
  assert.throws(() => { tag.value = lower - 1n; });
  tag.value = lower + 1n; assert.equal(tag.value, lower + 1n);
  assert.throws(() => { tag.value = BigInt(Date.UTC(2090, 0, 1)) * 10000n + 621355968000000000n; });
});
