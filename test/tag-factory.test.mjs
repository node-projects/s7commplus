import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTags, PlcTagDInt, PlcTagDIntArray, PlcTagStringArray, ItemAddress, Softdatatype, POffsetInfoType, OffsetInfoType, Reader } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('STRING and WSTRING factories match C# wire lengths for known and fallback capacities', () => {
  const cases = vectors.filter(v => v.kind === 'tagCapacity');
  assert.equal(cases.length, 28);
  for (const v of cases) {
    const tag = PlcTags.tagFactory('Capacity', new ItemAddress(), v.datatype, v.isArray, v.capacity);
    tag.setValue(tag instanceof PlcTagStringArray ? ['ab', 'c'] : 'ab');
    assert.equal(tag.getMaxStringLength(), v.maximum);
    assert.equal(tag.getWriteValue().getValue().length, v.length);
  }
});

test('PLC offset records distinguish plain arrays, structure members, and swapped string lengths', () => {
  for (const [type, maximum] of [[OffsetInfoType.Array1Dim, 70], [OffsetInfoType.ArrayMDim, 70],
    [OffsetInfoType.StructElemArray1Dim, 20], [OffsetInfoType.StructElemArrayMDim, 20], [OffsetInfoType.String, 20]]) {
    const bytes = Buffer.alloc(128); bytes.writeUInt16LE(70); bytes.writeUInt16LE(20, 2);
    assert.equal(POffsetInfoType.deserialize(new Reader(bytes), type).maxStringLength(), maximum);
  }
});

test('rectangular aggregates match the C# matrix, synchronize both views, and detect conflicting edits', () => {
  const expected = vectors.find(v => v.kind === 'tagMatrix');
  const tag = new PlcTagDIntArray('Matrix', new ItemAddress(), 123);
  const elements = Array.from({ length: 6 }, (_, index) => {
    const child = new PlcTagDInt(String(index + 1), new ItemAddress(), 123);
    child.setValue(index + 1);
    return child;
  });
  assert.throws(() => tag.setAggregateElements(elements, [2, 4]), { name: 'ArgumentException' });
  tag.setAggregateElements(elements, [2, 3]);
  tag.completeAggregateRead(0n);
  const shaped = tag.getValue();
  assert.deepEqual([shaped[0][2], shaped[1][0]], expected.initial);
  shaped[1][0] = 100;
  tag.prepareAggregateWrite();
  assert.deepEqual(elements.map(element => element.getValue()), expected.edited);
  tag.value[2] = 99;
  assert.equal(tag.getValue()[0][2], expected.refreshed);
  assert.throws(() => tag.setValue([[1, 2, 3], [4, 5]]), { name: 'ArgumentException' });
  tag.setValue([[1, 2, 3], [7, 8, 9]]);
  assert.deepEqual(elements.map(element => element.getValue()), expected.assigned);
  tag.getValue()[1][0] = 88;
  tag.value[0] = 66;
  assert.throws(() => tag.prepareAggregateWrite(), { name: 'InvalidOperationException', message: expected.conflict });
});

test('flat aggregates without a native array property distribute through their scalar element tags', () => {
  const create = () => PlcTags.tagFactory('Wide', new ItemAddress(), Softdatatype.S7COMMP_SOFTDATATYPE_WSTRING, false, 8);
  const parent = create(), elements = [create(), create()];
  parent.setAggregateElements(elements);
  parent.setValue(['abc', 'xyz']);
  assert.deepEqual(elements.map(element => element.value), ['abc', 'xyz']);
  parent.getValue()[0] = 'edit';
  parent.prepareAggregateWrite();
  assert.equal(elements[0].value, 'edit');
  assert.throws(() => parent.setValue([1, 2]), { name: 'ArgumentException' });
  assert.throws(() => parent.setValue(['abc']), { name: 'ArgumentException' });
});

test('tag factory matches C# for every defined soft datatype and both array choices', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tagFactory');
  // Match the C# oracle's uint-field filter, excluding the name dictionary.
  const expected = new Set([...Object.values(Softdatatype).filter(value => typeof value === 'number'), 0, 0xffffffff]);
  assert.equal(vectors.length, expected.size * 2);
  assert.deepEqual(new Set(vectors.map(v => v.datatype)), expected);
  for (const v of vectors) {
    const address = new ItemAddress(), tag = PlcTags.tagFactory('Factory', address, v.datatype, v.isArray);
    assert.equal(tag?.constructor.name ?? null, v.className, `datatype ${v.datatype}, array ${v.isArray}`);
    if (tag) {
      assert.equal(tag.name, v.name); assert.equal(tag.datatype, v.tagDatatype);
      assert.equal(tag.address === address, v.sameAddress); assert.equal(tag.quality, v.quality);
      assert.notEqual(PlcTags.tagFactory('Factory', address, v.datatype, v.isArray), tag);
    }
  }
});
