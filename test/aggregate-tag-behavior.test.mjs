import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { createClrDateTime } from '../dist/internal/clr-date-time.js';
import { getClrValueProperty } from '../dist/internal/clr-property.js';
import { appendNumberPreservingNaN } from '../dist/internal/number-array.js';

const allVectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const vectors = allVectors.filter(v => v.kind === 'aggregateTagBehavior');
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null, inner: fault(error.cause) } : null;
const mark = tag => { tag.quality = 0x80; tag.lastReadError = 55n; tag.lastWriteError = 77n; };
class DerivedDInt extends driver.PlcTagDInt {}
class ReadOnlyTag extends driver.PlcTag {
  valueType = 'int';
  get value() { return 7; }
  processReadResult() {}
  getWriteValue() { return new driver.ValueDInt(this.value); }
}
class GetterFaultTag extends driver.PlcTag {
  valueType = 'int';
  get value() { throw Object.assign(new Error('Getter failed.'), { name: 'InvalidOperationException' }); }
  set value(_) {}
  processReadResult() {}
  getWriteValue() { return new driver.ValueDInt(0); }
}
class MutationTag extends driver.PlcTag {
  valueType = 'int';
  stored = 0;
  onGet = null;
  onSet = null;
  constructor(name, value) { super(name, new driver.ItemAddress(), 123); this.value = value; }
  get value() { const action = this.onGet; this.onGet = null; action?.(); return this.stored; }
  set value(value) { this.stored = value; const action = this.onSet; this.onSet = null; action?.(); }
  processReadResult() {}
  getWriteValue() { return new driver.ValueDInt(this.value); }
}
function seed(type, array, index) {
  if (array) return [seed(type, false, index), seed(type, false, index + 1)];
  if (type === 'DateTime') return createClrDateTime(2001, 2, 3, 4, 5, index + 1) + 1234567n;
  if (type === 'string') return index === 0 ? 'A' : 'B';
  if (type === 'char') return String.fromCharCode(65 + index);
  if (type === 'bool') return index % 2 === 0;
  return ['long', 'ulong'].includes(type) ? BigInt(index + 1) : index + 1;
}
function create(type, name, index = 0) {
  if (type === 'null') return null;
  if (type === 'ReadOnlyTag') return new ReadOnlyTag(name, new driver.ItemAddress(), 123);
  if (type === 'GetterFaultTag') return new GetterFaultTag(name, new driver.ItemAddress(), 123);
  const Tag = type === 'DerivedDInt' ? DerivedDInt : driver['PlcTag' + type];
  const tag = new Tag(name, new driver.ItemAddress(), 123);
  if (getClrValueProperty(tag)) tag.value = seed(tag.valueType, tag.valueIsArray, index);
  if (tag instanceof driver.PlcTagDTL) { tag.valueNanosecond = 10 + index; tag.dtlInterfaceTimestamp = BigInt(20 + index); }
  mark(tag); return tag;
}
function convert(value) {
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number' && !Number.isFinite(value)) return String(value);
  if (Array.isArray(value)) return value.map(convert);
  return value;
}
function state(tag) {
  if (tag === null) return null;
  const property = getClrValueProperty(tag); let value = null, valueError;
  try { if (property) value = property.getValue(tag); } catch (failure) { valueError = failure; }
  return { value: convert(value), valueError: fault(valueError), quality: tag.quality,
    lastReadError: tag.lastReadError.toString(), lastWriteError: tag.lastWriteError.toString(), aggregate: convert(tag.aggregateValue),
    mirrored: tag.aggregateValue === value, ns: tag instanceof driver.PlcTagDTL ? [tag.valueNanosecond] : tag instanceof driver.PlcTagDTLArray ? tag.valueNanosecond : null,
    timestamps: tag instanceof driver.PlcTagDTL ? [tag.dtlInterfaceTimestamp.toString()] : tag instanceof driver.PlcTagDTLArray ? tag.dtlInterfaceTimestamps.map(String) : null };
}
function execute(v) {
  let parent = create(v.parentType, 'Parent');
  const old = [create('DInt', 'Old0'), create('DInt', 'Old1', 1)];
  parent.setAggregateElements(old); try { parent.completeAggregateRead(0n); } catch {}
  mark(parent);
  const children = v.childTypes.map((type, i) => create(type, 'Child' + i, i));
  if (v.scenario === 'readSetterFailure') {
    children[1] = new driver.PlcTagWString('Child1', new driver.ItemAddress(), 123, 65535);
    children[1].value = 'A'.repeat(255); mark(children[1]);
  }
  if (v.scenario === 'readDateFailure') children[1].value = createClrDateTime(1970, 1, 1);
  if (v.scenario === 'nullValue') {
    if (v.parentType === 'StringArray') {
      parent = new driver.PlcTagStringArray('Parent', new driver.ItemAddress(), 123);
      parent.setAggregateElements(old); parent.completeAggregateRead(0n); mark(parent);
    } else parent.value = null;
  }
  if (v.scenario.startsWith('length')) parent.value = Array.from({ length: Number(v.scenario.slice(6)) }, (_, i) => seed(parent.valueType, false, i));
  if (v.scenario === 'nullString') { parent.value[0] = null; parent.value[1] = 'A'; }
  if (v.scenario === 'writeDateFailure') parent.value = [createClrDateTime(2001, 2, 3), 0n];
  if (v.scenario === 'writeNsFailure') parent.valueNanosecond = [123, 0xffffffff];
  if (v.scenario === 'writeStampFailure') parent.dtlInterfaceTimestamps = [1n];
  if (v.scenario === 'longString') {
    parent.value = ['A', 'B'.repeat(254)];
    children[1] = new driver.PlcTagString('Child1', new driver.ItemAddress(), 123, 1);
    children[1].value = 'B'; mark(children[1]);
  }
  if (v.scenario === 'byteChar') parent.value = [65, 255];
  let error;
  try {
    parent.setAggregateElements(children);
    if (v.operation === 'read') parent.completeAggregateRead(BigInt(v.code));
    else if (v.operation === 'write') parent.prepareAggregateWrite();
    else if (v.operation === 'setNull') parent.setAggregateElements(null);
    else if (v.operation === 'diagnostic') parent.toString();
  } catch (failure) { error = failure; }
  return { error: fault(error), parent: state(parent), children: children.map(state), sharesElements: parent.aggregateElements === children };
}

test('all concrete tag classes match actual C# aggregate reflection, declared array types, binder conversions and failure state', () => {
  assert.equal(vectors.length, 4845);
  assert.equal(new Set(vectors.filter(v => v.operation === 'read').map(v => v.parentType)).size, 44);
  for (const v of vectors) assert.deepEqual(execute(v),
    { error: v.error, parent: v.parent, children: v.children, sharesElements: v.sharesElements },
    `${v.operation}/${v.parentType}/${v.childTypes}/${v.scenario}/${v.code}`);
});

test('aggregate adapters retain nested array identity rather than flattening or assigning jagged values to a scalar array', () => {
  const parent = new driver.PlcTagByteArray('Parent', new driver.ItemAddress(), 123), previous = parent.value;
  const first = new driver.PlcTagByteArray('First', new driver.ItemAddress(), 123), second = new driver.PlcTagByteArray('Second', new driver.ItemAddress(), 123);
  first.value = [1, 2]; second.value = null; const children = [first, second]; parent.setAggregateElements(children);
  parent.completeAggregateRead(0n);
  assert.equal(parent.aggregateElements, children); assert.equal(parent.value, previous);
  assert.equal(parent.aggregateValue[0], first.value); assert.equal(parent.aggregateValue[1], null);
  first.value[0] = 9; assert.equal(parent.aggregateValue[0][0], 9);
});

function floatingBits(type, value) {
  if (type !== 'float' && type !== 'double') return null;
  const writer = new driver.Writer();
  if (type === 'float') driver.S7p.encodeFloat(writer, value); else driver.S7p.encodeDouble(writer, value);
  return writer.build().toString('hex');
}
test('aggregate numeric binding and floating arrays retain actual C# signed limits, widening, zeros, infinities and NaN payload bits', () => {
  const cases = allVectors.filter(v => v.kind === 'aggregateNumericBoundary'); assert.equal(cases.length, 1436);
  for (const v of cases) {
    const parent = create(v.parentType, 'Parent'), children = [create(v.childType, 'Child0'), create(v.childType, 'Child1', 1)];
    const input = v.parentType === 'RealArray' ? driver.S7p.decodeFloat(new driver.Reader(Buffer.from(v.input, 'hex'))).value : Number(v.input);
    if (v.operation === 'write') {
      const values = []; appendNumberPreservingNaN(values, input); appendNumberPreservingNaN(values, input); parent.value = values;
    }
    else for (const child of children) getClrValueProperty(child).setValue(child, input, { name: 'float', arrayDepth: 0 });
    parent.setAggregateElements(children); let error;
    try { if (v.operation === 'write') parent.prepareAggregateWrite(); else parent.completeAggregateRead(0n); } catch (failure) { error = failure; }
    const result = { error: fault(error), parent: state(parent), children: children.map(state), bits: children.map(c => c.valueIsArray ? null : floatingBits(c.valueType, c.value)) };
    const expected = { error: v.error, parent: v.parent, children: v.children, bits: v.bits };
    if (v.operation === 'read') {
      result.aggregateBits = parent.aggregateValue.map(value => floatingBits(children[0].valueType, value)); expected.aggregateBits = v.aggregateBits;
    }
    assert.deepEqual(result, expected, `${v.operation}/${v.parentType}/${v.childType}/${v.input}`);
  }
});

test('aggregate loops retain C# dynamic collection counts, fixed result size, captured parent arrays and partial mutations', () => {
  const cases = allVectors.filter(v => v.kind === 'aggregateCollectionMutation'); assert.equal(cases.length, 32);
  for (const v of cases) {
    const parent = create('DIntArray', 'Parent');
    parent.setAggregateElements([create('DInt', 'Old0'), create('DInt', 'Old1', 1)]); parent.completeAggregateRead(0n);
    mark(parent); parent.value = [101, 102];
    const children = [new MutationTag('Child0', 1), new MutationTag('Child1', 2)];
    const action = () => {
      if (v.mode === 'clear') children.length = 0;
      else if (v.mode === 'shrink') children.pop();
      else if (v.mode === 'grow') children.push(new MutationTag('Added', 9));
      else if (v.mode === 'replace') children[1] = new MutationTag('Replacement', 9);
      else if (v.mode === 'mutateValues') parent.value[1] = 99;
      else if (v.mode === 'replaceParent') parent.value = [7, 8];
      else if (v.mode === 'throw') throw Object.assign(new Error('Mutation failed.'), { name: 'InvalidOperationException' });
    };
    if (v.operation === 'read') children[v.position].onGet = action; else children[v.position].onSet = action;
    parent.setAggregateElements(children); let error;
    try { if (v.operation === 'read') parent.completeAggregateRead(0n); else parent.prepareAggregateWrite(); } catch (failure) { error = failure; }
    assert.deepEqual({ error: fault(error), parent: state(parent), children: children.map(state), count: children.length, sharesElements: parent.aggregateElements === children },
      { error: v.error, parent: v.parent, children: v.children, count: v.count, sharesElements: v.sharesElements }, `${v.operation}/${v.position}/${v.mode}`);
  }
});
