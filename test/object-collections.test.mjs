import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PObject, Writer } from '../dist/index.js';

test('PObject collections preserve captured C# keys, order and reference ownership after header mutations', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'objectCollection');
  assert.equal(vectors.length, 32);
  for (const v of vectors) {
    const parent = new PObject(10, 20, 30), first = new PObject(1, v.initialClass, 40), second = new PObject(2, v.initialClass, 50);
    parent.addObject(first); parent.addObject(second);
    first.classId = v.newClass;
    if (v.changeRelation) first.relationId = 3;
    const byInitial = parent.getObjectsByClassId(v.initialClass), byNew = parent.getObjectsByClassId(v.newClass);
    const context = JSON.stringify({ initialClass: v.initialClass, newClass: v.newClass, changeRelation: v.changeRelation });
    assert.deepEqual(byInitial.map(child => child.relationId), v.initialRelations, context);
    assert.deepEqual(byNew.map(child => child.relationId), v.newRelations, context);
    assert.equal(parent.getObjectByClassId(v.initialClass, 1) === first, v.oldKeyOwnsFirst, context);
    assert.equal(byInitial[0] === first, v.firstReferenceShared, context);
    const list = parent.getObjects(); list.length = 0;
    assert.equal(parent.getObjects().length, v.countAfterClearingList, context);
    const output = new Writer();
    assert.equal(parent.serialize(output), v.serializedLength, context);
    assert.equal(output.build().toString('hex'), v.hex, context);
    assert.equal(parent.toString().replaceAll('\r\n', '\n'), v.diagnostic.replaceAll('\r\n', '\n'), context);
  }
});
