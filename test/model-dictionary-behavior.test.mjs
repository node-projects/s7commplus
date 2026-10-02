import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const keys = [128, 7, 0xffffffff];
const fieldName = name => name[0].toLowerCase() + name.slice(1);
const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null };
const normalize = text => text.replaceAll('\r\n', '\n');
function call(action) {
  try { const value = action(); return { value: typeof value === 'string' ? normalize(value) : value, error: null }; }
  catch (error) { return { value: null, error: fault(error) }; }
}
function box(value) {
  if (value instanceof d.ValueDInt) return value.getValue();
  if (value instanceof d.PObject) return { relationId: value.relationId, classId: value.classId, attributeId: value.attributeId };
  return typeof value === 'bigint' ? value.toString() : value;
}
const entries = values => values == null ? null : [...values].map(([key, value]) => ({ key, value: box(value) }));
function config(v) {
  const field = fieldName(v.field);
  const key = n => v.field === 'Objects' ? `${n}:3` : n;
  const item = n => v.field === 'Objects' ? new d.PObject(n, 1, n)
    : v.field === 'Attributes' || v.field === 'Values' ? new d.ValueDInt(n)
      : v.field === 'ErrorValues' ? BigInt(n) : n;
  const defaultValue = v.field === 'Objects' || v.field === 'Attributes' || v.field === 'Values' ? null
    : v.field === 'ErrorValues' ? 0n : 0;
  return { field, key, item, defaultValue };
}
function owner(type) { return type === 'PObject' ? new d.PObject(10, 20, 30) : new d[type](2); }
function seed(v) {
  const result = owner(v.type), { field, key, item } = config(v);
  for (let i = 0; i < v.count; i++) result[field].set(key(keys[i]), item(i + 1));
  return result;
}
function mutate(values, mutation, v, replacement = config(v).item(77)) {
  const { key, defaultValue } = config(v);
  switch (mutation) {
    case 'overwriteFirst': if (values.has(key(128))) values.set(key(128), replacement); break;
    case 'add': values.set(key(9), replacement); break;
    case 'removeFirst': values.delete(key(128)); break;
    case 'removeMissing': values.delete(key(9)); break;
    case 'clear': values.clear(); break;
    case 'removeReadd': values.delete(key(128)); values.set(key(128), replacement); break;
    case 'clearAdd': values.clear(); values.set(key(9), replacement); break;
    case 'removeTwoAddTwo': values.delete(key(128)); values.delete(key(7)); values.set(key(9), replacement); values.set(key(10), replacement); break;
    case 'removeLastAdd': values.delete(key(0xffffffff)); values.set(key(9), replacement); break;
    case 'setNull': values.set(key(128), defaultValue); break;
    default: throw new Error(mutation);
  }
}
function wire(value) {
  if (!(value instanceof d.PObject)) return null;
  const bytes = new d.Writer().u8(99); let length = null, error = null;
  try { length = value.serialize(bytes); } catch (failure) { error = fault(failure); }
  return { length, encoded: bytes.build().toString('hex'), error };
}
function snapshot(value, v) { return { entries: entries(value[fieldName(v.field)]), diagnostic: call(() => value.toString()), wire: wire(value) }; }
function expected(value) {
  // Native diagnostics use the host newline, while fixtures are generated on Windows.
  return JSON.parse(JSON.stringify(value).replaceAll('\\r\\n', '\\n'));
}

test('nine object/response/notification dictionaries retain C# concrete enumerator order, versions and failure state', () => {
  const cases = vectors.filter(v => v.kind === 'modelDictionaryIterator'); assert.equal(cases.length, 2430);
  for (const v of cases) {
    const value = seed(v), dictionary = value[fieldName(v.field)], iterator = dictionary[v.access](), steps = [];
    const next = () => {
      const entry = iterator.next();
      const result = entry.done ? null : v.access === 'keys' ? { key: entry.value }
        : v.access === 'values' ? { value: box(entry.value) } : { key: entry.value[0], value: box(entry.value[1]) };
      steps.push({ done: entry.done, value: result }); return !entry.done;
    };
    if (v.timing === 'one') next(); if (v.timing === 'end') while (next()) {}
    mutate(dictionary, v.mutation, v); let error = null;
    try { while (next()) {} } catch (failure) { error = fault(failure); }
    assert.deepEqual({ steps, error, snapshot: snapshot(value, v) }, expected({ steps: v.steps, error: v.error, snapshot: v.snapshot }), JSON.stringify([v.type, v.field, v.count, v.access, v.timing, v.mutation]));
  }
});

test('nine model dictionaries retain C# foreach mutation results, complete diagnostics and partial serialized bytes', () => {
  const cases = vectors.filter(v => v.kind === 'modelDictionaryForEach'); assert.equal(cases.length, 540);
  for (const v of cases) {
    const value = seed(v), dictionary = value[fieldName(v.field)], observed = []; let error = null;
    try { dictionary.forEach((item, key) => {
      observed.push({ key, value: box(item) });
      if (observed.length === (v.timing === 'first' ? 1 : v.count)) mutate(dictionary, v.mutation, v);
    }); } catch (failure) { error = fault(failure); }
    assert.deepEqual({ entries: observed, error, snapshot: snapshot(value, v) }, expected({ entries: v.entries, error: v.error, snapshot: v.snapshot }), JSON.stringify([v.type, v.field, v.count, v.timing, v.mutation]));
  }
});

test('model dictionary field reassignment retains caller identity, nulls, shared values and independent replacement ownership', () => {
  const cases = vectors.filter(v => v.kind === 'modelDictionaryAssignment'); assert.equal(cases.length, 270);
  for (const v of cases) {
    const value = owner(v.type), { field, key, item } = config(v), source = new Map();
    for (let i = 0; i < v.count; i++) source.set(key(keys[i]), item(i + 1));
    value[field] = source; const captured = value[field];
    assert.equal(captured, source); if (v.count) assert.equal(captured.get(key(128)), source.get(key(128)));
    assert.equal(Object.getOwnPropertyDescriptor(value, field)?.enumerable, true, 'C# public dictionary fields remain enumerable own fields');
    assert.equal(Object.entries(value).find(([name]) => name === field)?.[1], source);
    const iterator = source.entries();
    mutate(source, v.mutation, v); const initial = snapshot(value, v);
    // In-place adoption must observe later caller mutations through its original reference.
    if (['add', 'removeReadd', 'clearAdd', 'removeTwoAddTwo', 'removeLastAdd'].includes(v.mutation)
      || v.mutation === 'setNull' && v.count === 0) assert.throws(() => iterator.next(), { name: 'InvalidOperationException' });
    const replacement = new Map(); for (let i = 0; i < v.count; i++) replacement.set(key(keys[i]), item(i + 1));
    value[field] = replacement; assert.equal(value[field], replacement);
    mutate(source, 'add', v, item(88)); const replaced = snapshot(value, v); value[field] = null;
    assert.equal(value[field], null);
    assert.equal(Object.entries(value).find(([name]) => name === field)?.[1], null);
    assert.deepEqual({ retainedSource: source === captured, source: entries(source), snapshot: initial, replaced, nullSnapshot: snapshot(value, v) },
      expected({ retainedSource: v.retainedSource, source: v.source, snapshot: v.snapshot, replaced: v.replaced, nullSnapshot: v.nullSnapshot }), JSON.stringify([v.type, v.field, v.count, v.mutation]));
  }
});

test('PObject dictionary methods preserve exact C# duplicate/missing/null diagnostics and partial write order', () => {
  const cases = vectors.filter(v => v.kind === 'objectDictionaryOperation'); assert.equal(cases.length, 77);
  for (const v of cases) {
    const value = new d.PObject(10, 20, 30), child = new d.PObject(1, 128, 40), item = new d.ValueDInt(7);
    if (v.mode !== 'empty') { value.addAttribute(128, item); value.addObject(child); value.addRelation(128, 7); }
    switch (v.mode) {
      case 'nullAttributes': value.attributes = null; break;
      case 'nullObjects': value.objects = null; break;
      case 'nullRelations': value.relations = null; break;
      case 'nullAttributeValue': value.attributes.set(128, null); break;
      case 'nullObjectValue': value.objects.set('128:1', null); break;
    }
    const bytes = new d.Writer().u8(99);
    const result = call(() => {
      switch (v.operation) {
        case 'addAttribute': value.addAttribute(128, item); return null;
        case 'getAttribute': return box(value.getAttribute(128));
        case 'addRelation': value.addRelation(128, 9); return null;
        case 'addObject': value.addObject(child); return null;
        case 'addNullObject': value.addObject(null); return null;
        case 'getObjectByClassId': return box(value.getObjectByClassId(128, 1));
        case 'getMissingObject': return box(value.getObjectByClassId(0xffffffff, 7));
        case 'getObjects': return value.getObjects().map(box);
        case 'getObjectsByClassId': return value.getObjectsByClassId(128).map(box);
        case 'serialize': return value.serialize(bytes);
        case 'toString': return value.toString();
        default: throw new Error(v.operation);
      }
    });
    assert.deepEqual({ result, attributes: entries(value.attributes), objects: entries(value.objects), relations: entries(value.relations), encoded: bytes.build().toString('hex') },
      expected({ result: v.result, attributes: v.attributes, objects: v.objects, relations: v.relations, encoded: v.encoded }), JSON.stringify([v.mode, v.operation]));
  }
});
