import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('struct classes match C# packed boundaries, nested values, arrays and fixed-width events', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'structClass');
  assert.equal(vectors.length, 96);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const value = driver.PValue.deserialize(reader, vector.fixedWidth);
    assert.ok(value instanceof driver[vector.input]);
    assert.equal(reader.remaining, 0);
    const struct = value instanceof driver.ValueStruct ? value : value.getValue()[0];
    assert.equal(struct.toString().replaceAll('\r\n', '\n'), vector.diagnostic);
    const writer = new driver.Writer();
    assert.equal(value.serialize(writer), vector.length);
    assert.equal(writer.build().toString('hex'), vector.encoded);
  }
});
test('struct lookup, duplicate rejection and array copy semantics match the C# API', () => {
  const struct = new driver.ValueStruct(42);
  const member = new driver.ValueUDInt(123);
  struct.addStructElement(7, member);
  assert.equal(struct.getStructElement(7), member);
  assert.throws(() => struct.getStructElement(8), { name: 'KeyNotFoundException', message: "The given key '8' was not present in the dictionary." });
  assert.throws(() => struct.addStructElement(7, member), { name: 'ArgumentException', message: 'An item with the same key has already been added. Key: 7' });
  const source = [struct];
  const array = new driver.ValueStructArray(source);
  source.push(new driver.ValueStruct(43));
  array.getValue().pop();
  assert.equal(array.getValue().length, 2);
});
