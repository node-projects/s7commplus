import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagDateAndTimeArray, PlcTagDateAndTime, ItemAddress, ValueUSIntArray, Writer } from '../dist/index.js';
test('DATE_AND_TIME arrays match corrected C# per-element milliseconds and failure state', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'dateAndTimeArray');
  assert.equal(vectors.length, 8);
  for (const v of vectors) {
    const tag = new PlcTagDateAndTimeArray('Test', new ItemAddress(), 123);
    tag.value = v.ticks.map(BigInt);
    const read = () => tag.processReadResult(new ValueUSIntArray(v.bytes), 0n);
    if (v.threw) assert.throws(read); else read();
    assert.deepEqual(tag.value, v.ticks.map(BigInt)); assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
    const writer = new Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
  }
  const parent = new PlcTagDateAndTimeArray('Test', new ItemAddress(), 123);
  const child = new PlcTagDateAndTime('Element', new ItemAddress(), 123);
  parent.setAggregateElements([child]); parent.completeAggregateRead(0n);
  assert.deepEqual(parent.value, [child.value]); assert.equal(parent.value, parent.aggregateValue);
  const value = child.value + 1230000n; parent.value = [value]; parent.prepareAggregateWrite(); assert.equal(child.value, value);
  assert.throws(() => { parent.value = [0n]; });
  assert.throws(() => { parent.value = [BigInt(Date.UTC(2090, 0, 1)) * 10000n + 621355968000000000n]; });
});
