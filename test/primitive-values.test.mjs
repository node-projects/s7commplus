import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
function normalize(v) {
  if (typeof v === 'bigint') return v.toString();
  if (v instanceof Map) return [...v].map(([key, value]) => [key, normalize(value)]);
  return Array.isArray(v) ? v.map(normalize) : v;
}
test('primitive classes match C# constructors, flags, serializers, getters and diagnostics', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'primitiveClass');
  assert.equal(vectors.length, 234);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const value = driver.PValue.deserialize(reader);
    assert.ok(value instanceof driver[vector.input], vector.input);
    assert.equal(reader.remaining, 0);
    assert.deepEqual(normalize(value.getValue()), vector.expected, vector.input);
    assert.equal(value.toString(), vector.diagnostic, vector.input);
    assert.equal(value.isArray(), vector.isArray);
    assert.equal(value.isAddressArray(), vector.isAddressArray);
    assert.equal(value.isSparseArray(), vector.isSparseArray);
    const writer = new driver.Writer().u8(99);
    assert.equal(value.serialize(writer), vector.length);
    assert.equal(writer.build().subarray(1).toString('hex'), vector.hex);
    const reconstructed = new driver[vector.input](value.getValue(), vector.flags);
    const encoded = new driver.Writer();
    reconstructed.serialize(encoded);
    assert.equal(encoded.build().toString('hex'), vector.hex);
  }
});
test('primitive constructors preserve C# collection copy semantics', () => {
  assert.equal(new driver.ValueReal(0.1).getValue(), Math.fround(0.1));
  assert.deepEqual(new driver.ValueRealArray([0.1]).getValue(), [Math.fround(0.1)]);
  const source = [1, 2];
  const array = new driver.ValueDIntArray(source);
  source[0] = 99;
  assert.deepEqual(array.getValue(), [1, 2]);
  const strings = ['one'];
  const shared = new driver.ValueWStringArray(strings);
  strings[0] = 'two';
  assert.equal(shared.getValue()[0], 'two');
  const map = new Map([[1, 2]]);
  const sparse = new driver.ValueUDIntSparseArray(map);
  map.set(1, 3);
  assert.equal(sparse.getValue().get(1), 2);
});
test('fixed-width system-event decoding skips reserved header bytes', () => {
  const reader = new driver.Reader(Buffer.from('ff00ee04ffffffff', 'hex'));
  const value = driver.PValue.deserialize(reader, true);
  assert.ok(value instanceof driver.ValueUDInt);
  assert.equal(value.getValue(), 0xffffffff);
  assert.equal(reader.remaining, 0);
});
