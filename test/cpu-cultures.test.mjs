import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusCpuCultureInfo } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'numberCulture');
test('native CPU culture descriptors match C# LCID names and number formats', () => {
  for (const v of vectors) {
    const info = new S7CommPlusCpuCultureInfo([v.id, v.id]);
    assert.deepEqual(info.languageIds, [v.id]); assert.equal(info.primaryCulture.name, v.name);
    assert.deepEqual(info.primaryCulture.numberFormat, v.culture);
  }
  const empty = new S7CommPlusCpuCultureInfo(null); assert.equal(empty.primaryCulture, null);
  const missing = new S7CommPlusCpuCultureInfo([65535]); assert.deepEqual(missing.unresolvedLanguageIds, [65535]); assert.equal(missing.primaryCulture, null);
  for (const id of [-1, 0]) assert.throws(() => new S7CommPlusCpuCultureInfo([id]), RangeError);
});
