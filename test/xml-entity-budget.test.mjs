import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseXml } from '../dist/internal/xml-tree.js';
test('XML entity budgets count decoded input frames at the C# ten-million-character boundary', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'xmlEntityBudget');
  assert.equal(vectors.length, 20);
  const hash = value => createHash('sha256').update(value).digest('hex');
  for (const v of vectors) {
    let declarations = '';
    for (let i = 0; i < v.depth; i++) declarations += `<!ENTITY e${i} '&e${i + 1};'>`;
    const body = (v.carriageReturn ? '&#13;' : 'A').repeat(v.leafLength);
    declarations += `<!ENTITY e${v.depth} '${body}'>`;
    const content = v.attribute ? "<Root Name='&e0;'/>" : '<Root>&e0;</Root>';
    let error = null, textLength = null, attributeLength = null, textHash = null, attributeHash = null;
    try {
      const root = parseXml(`<!DOCTYPE Root [${declarations}]>${content}`, { preserveWhitespace: false });
      const value = root.attributes.get('Name');
      textLength = root.text.length; attributeLength = value?.length ?? null;
      textHash = hash(root.text); attributeHash = value === undefined ? null : hash(value);
    } catch (failure) {
      assert.ok(failure instanceof Error && !(failure instanceof RangeError) && !(failure instanceof TypeError));
      error = 'XmlException';
    }
    assert.deepEqual({ error, textLength, attributeLength, textHash, attributeHash },
      { error: v.error, textLength: v.textLength, attributeLength: v.attributeLength, textHash: v.textHash, attributeHash: v.attributeHash }, JSON.stringify(v));
  }
});
