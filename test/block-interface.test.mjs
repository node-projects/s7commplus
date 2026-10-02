import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BlockInterfaceModel } from '../dist/internal/block-interface-model.js';

test('block interface models match C# part order, ordinal attributes, whitespace and member paths', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'blockInterfaceBoundary');
  assert.equal(vectors.length, 55);
  for (const v of vectors) {
    let model = null, error = null;
    try { model = BlockInterfaceModel.tryCreate(v.xml); }
    catch (e) { assert.ok(!(e instanceof TypeError) && !(e instanceof RangeError)); error = 'XmlException'; }
    assert.equal(error, v.error, v.xml);
    assert.equal(model !== null, v.created, v.xml);
    for (const result of v.paths) {
      const memberPath = model.tryResolveMemberPath(result.path);
      assert.equal(memberPath !== null, result.success, `${v.xml}: ${result.path}`);
      assert.equal(memberPath, result.memberPath, `${v.xml}: ${result.path}`);
    }
  }
});
