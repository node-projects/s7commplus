import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('time classes match C# full-range nanoseconds, array headers and diagnostics', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'timeClass');
  assert.equal(vectors.length, 448);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const value = driver.PValue.deserialize(reader);
    assert.ok(value instanceof driver[vector.input]);
    assert.equal(reader.remaining, 0);
    assert.equal(value.toString(), vector.diagnostic, vector.input + ' ' + vector.expected);
    assert.equal((Array.isArray(value.value) ? value.value[0] : value.value).toString(), vector.expected);
    const writer = new driver.Writer();
    assert.equal(value.serialize(writer), vector.length);
    assert.equal(writer.build().toString('hex'), vector.hex);
  }
});
test('time arrays preserve C# copy semantics and default to array flags', () => {
  const source = [1n];
  const timestamps = new driver.ValueTimestampArray(source);
  const timespans = new driver.ValueTimespanArray(source);
  source[0] = 2n;
  assert.deepEqual(timestamps.getValue(), [2n]);
  assert.deepEqual(timespans.getValue(), [1n]);
  assert.ok(timestamps.isArray());
  assert.ok(timespans.isArray());
});
test('time classes decode fixed-width system-event values', () => {
  const writer = new driver.Writer().u16(0x90).u16(driver.Datatype.Timespan).u32(2);
  writer.u64(0x8000000000000000n).u64(0xffffffffffffffffn);
  const value = driver.PValue.deserialize(new driver.Reader(writer.build()), true);
  assert.deepEqual(value.getValue(), [-(1n << 63n), -1n]);
  const timestamp = new driver.Writer().u16(0).u16(driver.Datatype.Timestamp).u64(0xffffffffffffffffn);
  assert.equal(driver.PValue.deserialize(new driver.Reader(timestamp.build()), true).getValue(), 0xffffffffffffffffn);
});
