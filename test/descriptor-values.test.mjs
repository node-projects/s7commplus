import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('descriptor classes match C# for fixed-width system events and ordinary payloads', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'descriptorClass');
  assert.equal(vectors.length, 120);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const value = driver.PValue.deserialize(reader, vector.fixedWidth);
    assert.ok(value instanceof driver[vector.input]);
    assert.equal(reader.remaining, 0);
    assert.equal(value.flags, vector.flags);
    let payload = value instanceof driver.ValueNullArray ? value.count : value.value;
    if (payload instanceof Map) payload = [...payload];
    assert.deepEqual(payload, vector.expected, vector.input);
    const writer = new driver.Writer();
    assert.equal(value.serialize(writer), vector.length);
    assert.equal(writer.build().toString('hex'), vector.encoded);
    if (value instanceof driver.ValueVariantArray || value instanceof driver.ValueS7StringArray) {
      const elements = value.getValue();
      assert.equal(elements.length, 2);
      assert.equal(elements[0].flags, vector.flags);
      elements.pop();
      assert.equal(value.getValue().length, 2);
    }
  }
});
test('descriptor constructors retain input collections and return defensive copies like C#', () => {
  const source = [new driver.ValueVariant(1)];
  const array = new driver.ValueVariantArray(source, 0x20);
  source.push(new driver.ValueVariant(2));
  array.getValue().pop();
  assert.deepEqual(array.value, [1, 2]);
  const map = new Map([[1, new driver.ValueVariant(42)]]);
  const sparse = new driver.ValueVariantSparseArray(map);
  map.set(2, new driver.ValueVariant(43));
  sparse.getValue().clear();
  assert.deepEqual([...sparse.value], [[1, 42], [2, 43]]);
  assert.deepEqual(new driver.ValueS7StringArray(null).getValue(), []);
});
test('descriptor payload serialization supports fixed and variable counters', () => {
  for (const value of [new driver.ValueVariant(128), new driver.ValueS7String(128)]) {
    const fixed = new driver.Writer(), variable = new driver.Writer();
    assert.equal(value.serializePayload(fixed, true), 4);
    assert.equal(value.serializePayload(variable, false), 2);
    assert.equal(fixed.build().toString('hex'), '00000080');
    assert.equal(variable.build().toString('hex'), '8100');
  }
});
