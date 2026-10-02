import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { ClrDictionaryMap } from '../dist/internal/clr-dictionary-map.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const keys = [128, 7, 0xffffffff];
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
const box = value => value instanceof driver.ValueVariant ? value.getValue() : value;
const item = (type, index) => type === 'Variant' ? new driver.ValueVariant(index) : type === 'WString' ? 'value' + index : index;
const entries = values => [...values].map(([key, value]) => ({ key, value: box(value) }));
function create(v) {
  // C# dictionaries are modeled by the native adapter; VARIANT also exercises adoption of an ordinary Map.
  const source = v.type === 'Variant' ? new Map() : new ClrDictionaryMap();
  for (let i = 0; i < v.count; i++) source.set(keys[i], item(v.type, i + 1));
  const output = new driver['Value' + v.type + 'SparseArray'](source, v.flags);
  return { source, output, dictionary: output.getValue() };
}
function snapshot(output) {
  const writer = new driver.Writer().u8(99); let length = null, error;
  try { length = output.serialize(writer); } catch (failure) { error = failure; }
  return { entries: entries(output.getValue()), length, encoded: writer.build().toString('hex'), error: fault(error), diagnostic: output.toString() };
}
function mutate(values, type, mutation) {
  const replacement = item(type, 77);
  switch (mutation) {
    case 'overwriteFirst': if (values.has(128)) values.set(128, replacement); break;
    case 'add': values.set(9, replacement); break;
    case 'removeFirst': values.delete(128); break;
    case 'removeMissing': values.delete(9); break;
    case 'clear': values.clear(); break;
    case 'removeReadd': values.delete(128); values.set(128, replacement); break;
    case 'clearAdd': values.clear(); values.set(9, replacement); break;
    case 'removeTwoAddTwo': values.delete(128); values.delete(7); values.set(9, replacement); values.set(10, replacement); break;
    case 'removeLastAdd': values.delete(0xffffffff); values.set(9, replacement); break;
    case 'setNull': values.set(128, type === 'WString' || type === 'Variant' ? null : 0); break;
  }
}
test('numeric, WSTRING and VARIANT sparse iterators match actual C# mutation versions, recycled slots and getter ownership', () => {
  const cases = vectors.filter(v => v.kind === 'sparseDictionaryIterator'); assert.equal(cases.length, 1890);
  for (const v of cases) {
    const { source, output, dictionary } = create(v), iterator = dictionary[v.access](), steps = [];
    const next = () => {
      const result = iterator.next(); let value = null;
      if (!result.done) value = v.access === 'keys' ? { key: result.value } : v.access === 'values' ? { value: box(result.value) } : { key: result.value[0], value: box(result.value[1]) };
      steps.push({ done: !!result.done, value }); return !result.done;
    };
    if (v.timing === 'one') next(); if (v.timing === 'end') while (next()) {}
    mutate(dictionary, v.type, v.mutation); let error;
    try { while (next()) {} } catch (failure) { error = failure; }
    assert.deepEqual({ steps, error: fault(error), sharesGetter: dictionary === output.getValue(), getter: entries(dictionary), source: entries(source), snapshot: snapshot(output) },
      { steps: v.steps, error: v.error, sharesGetter: v.sharesGetter, getter: v.getter, source: v.source, snapshot: v.snapshot },
      `${v.type}/${v.count}/${v.flags}/${v.access}/${v.timing}/${v.mutation}`);
  }
});
test('sparse forEach mutations retain actual C# foreach invalidation, value references and complete wire/diagnostic output', () => {
  const cases = vectors.filter(v => v.kind === 'sparseDictionaryForEach'); assert.equal(cases.length, 420);
  for (const v of cases) {
    const { source, output, dictionary } = create(v), observed = []; let error;
    try { dictionary.forEach((value, key, map) => {
      assert.equal(map, dictionary); observed.push({ key, value: box(value) });
      if (observed.length === (v.timing === 'first' ? 1 : v.count)) mutate(dictionary, v.type, v.mutation);
    }); } catch (failure) { error = failure; }
    assert.deepEqual({ entries: observed, error: fault(error), getter: entries(dictionary), source: entries(source), snapshot: snapshot(output) },
      { entries: v.entries, error: v.error, getter: v.getter, source: v.source, snapshot: v.snapshot }, `${v.type}/${v.count}/${v.flags}/${v.timing}/${v.mutation}`);
  }
});
test('sparse constructors retain C# copied numeric/string dictionaries and shared VARIANT input with independent getter copies', () => {
  const cases = vectors.filter(v => v.kind === 'sparseDictionarySource'); assert.equal(cases.length, 210);
  for (const v of cases) {
    const { source, output, dictionary: first } = create(v), second = output.getValue(); mutate(source, v.type, v.mutation);
    assert.deepEqual({ source: entries(source), first: entries(first), second: entries(second), sharesGetter: first === second, sharesSource: first === source, snapshot: snapshot(output) },
      { source: v.source, first: v.first, second: v.second, sharesGetter: v.sharesGetter, sharesSource: v.sharesSource, snapshot: v.snapshot }, `${v.type}/${v.count}/${v.flags}/${v.mutation}`);
  }
});
test('VARIANT adopts a caller Map without changing its identity and returned dictionary copies retain shared payload objects', () => {
  const payload = new driver.ValueVariant(1), source = new Map([[128, payload], [7, new driver.ValueVariant(2)], [9, new driver.ValueVariant(3)]]);
  const original = source, output = new driver.ValueVariantSparseArray(source), first = output.getValue(), second = output.getValue();
  assert.equal(source, original); assert.ok(source instanceof Map);
  assert.notEqual(first, second); assert.notEqual(first, source); assert.equal(first.get(128), payload); assert.equal(second.get(128), payload);
  source.delete(128); source.delete(7); source.set(10, payload); source.set(11, payload);
  assert.deepEqual([...source.keys()], [11, 10, 9]); assert.deepEqual([...output.getValue().keys()], [11, 10, 9]);
  assert.deepEqual([...first.keys()], [128, 7, 9]);
  const iterator = source.keys(); source.set(12, payload);
  assert.throws(() => iterator.next(), { name: 'InvalidOperationException', message: 'Collection was modified; enumeration operation may not execute.' });
});
