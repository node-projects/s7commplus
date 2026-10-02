import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusSymbolCommentParser as Parser } from '../dist/internal/symbol-comment-parser.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('localized comment XML matches C# whitespace, path fallback and XML text handling', () => {
  const cases = vectors.filter(v => v.kind === 'commentXmlBoundary');
  assert.equal(cases.length, 37);
  for (const v of cases) {
    let catalog, error = null;
    try { catalog = Parser.parse(0x8a0e0001, 'DB', v.xml, v.model); }
    catch (e) { assert.ok(!(e instanceof TypeError) && !(e instanceof RangeError)); error = 'XmlException'; }
    assert.equal(error, v.error, v.xml);
    if (!catalog) continue;
    const symbol = catalog.tryGetComments({ name: 'DB.Value' }), address = catalog.tryGetComments({ accessSequence: '8A0E0001.A' });
    assert.equal(catalog.count, v.count, v.xml);
    assert.deepEqual(symbol && Object.fromEntries(symbol), v.symbol, v.xml);
    assert.deepEqual(address && Object.fromEntries(address), v.address, v.xml);
  }
});
test('comment reference IDs match C# UInt32 integer/hexadecimal boundaries and final NUL grammar', () => {
  const cases = vectors.filter(v => v.kind === 'commentUInt32Boundary');
  assert.equal(cases.length, 23);
  for (const v of cases) {
    const value = Parser.tryParseUInt32(v.text);
    assert.equal(value !== null, v.success, JSON.stringify(v.text));
    if (v.success) assert.equal(value, v.value, JSON.stringify(v.text));
  }
});
