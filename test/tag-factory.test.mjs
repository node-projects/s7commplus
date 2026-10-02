import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTags, ItemAddress, Softdatatype } from '../dist/index.js';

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
