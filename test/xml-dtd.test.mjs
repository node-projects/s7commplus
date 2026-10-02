import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseXml } from '../dist/internal/xml-tree.js';
test('shared XML DTD parsing matches C# declarations, defaults and deep entity/content models', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'xmlDtd');
  assert.equal(vectors.length, 438);
  const snapshot = node => ({ local: node.local, uri: node.uri, attributes: Object.fromEntries(node.attributes),
    allAttributes: node.allAttributes, children: node.children.map(snapshot), text: node.text });
  for (const v of vectors) {
    let root = null, error = null;
    try { root = snapshot(parseXml(v.xml, { preserveWhitespace: false })); } catch (failure) {
      assert.ok(failure instanceof Error && !(failure instanceof RangeError) && !(failure instanceof TypeError), v.xml);
      error = 'XmlException';
    }
    assert.equal(error, v.error, v.xml);
    assert.deepEqual(root, v.root, v.xml);
  }
});
