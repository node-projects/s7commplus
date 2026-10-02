import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7p, PObject, Reader, Writer } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
function snapshot(root) {
  if (root === null) return null;
  const nodes = [], pending = [root];
  while (pending.length) {
    const current = pending.pop(), children = current.getObjects();
    nodes.push({ relationId: current.relationId, classId: current.classId, classFlags: current.classFlags,
      attributeId: current.attributeId, childCount: children.length,
      attributes: [...current.attributes].map(([id, value]) => {
        const bytes = new Writer(); value.serialize(bytes); return { id, hex: bytes.build().toString('hex') };
      }) });
    for (let i = children.length - 1; i >= 0; i--) pending.push(children[i]);
  }
  return nodes;
}

test('deep object/list decoding matches C# beyond the former nesting limit, including truncation and ref ownership', () => {
  const cases = vectors.filter(v => v.kind === 'deepObject'); assert.equal(cases.length, 108);
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.hex, 'hex')), reference = { value: null };
    let length = null, error;
    try {
      const result = v.mode === 'list' ? S7p.decodeObjectList(reader, reference)
        : S7p.decodeObject(reader, null, v.mode === 'objectAsList', 0, reference);
      length = result.length;
    } catch (failure) { error = failure; }
    const label = JSON.stringify({ depth: v.depth, truncation: v.truncation, mode: v.mode });
    if (v.truncation === 'sentinel') assert.equal(v.errorType, null, label);
    assert.equal(length, v.length, label); assert.equal(reader.offset, v.position, label);
    assert.equal(error?.name ?? null, v.errorType, label); assert.equal(error?.message ?? null, v.message, label);
    assert.deepEqual(v.mode === 'list' ? reference.value?.map(snapshot) ?? null : snapshot(reference.value), v.decoded, label);
    let serialized = null;
    if (v.mode !== 'list' && reference.value !== null) {
      const bytes = new Writer(); reference.value.serialize(bytes); serialized = bytes.build().toString('hex');
    }
    assert.equal(serialized, v.serialized, label);
    if (v.mode === 'objectAsList' && v.truncation === 'none') {
      assert.equal(v.errorType, null, label);
      const convenienceReader = new Reader(Buffer.from(v.hex, 'hex'));
      const convenience = PObject.deserialize(convenienceReader);
      assert.equal(convenienceReader.offset, v.position); assert.deepEqual(snapshot(convenience), v.decoded);
      assert.equal(convenience.deserializeByteCount, v.length);
    }
  }
});
