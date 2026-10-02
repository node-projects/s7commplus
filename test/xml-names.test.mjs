import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isXmlNcName } from '../dist/internal/xml-names.js';
import { parseXml } from '../dist/internal/xml-tree.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('native XML names match every C# UTF-16 start/continuation character', () => {
  const cases = vectors.filter(v => v.kind === 'xmlNameCharacters');
  assert.equal(cases.length, 1);
  const flags = Buffer.from(cases[0].flags, 'base64');
  assert.equal(flags.length, 65536);
  for (let value = 0; value < flags.length; value++) {
    const character = String.fromCharCode(value);
    assert.equal(isXmlNcName(character), (flags[value] & 1) !== 0, `start ${value.toString(16)}`);
    assert.equal(isXmlNcName('A' + character), (flags[value] & 2) !== 0, `continuation ${value.toString(16)}`);
  }
});
test('XML parsing matches actual C# name rejection for BMP and supplementary boundaries', () => {
  const cases = vectors.filter(v => v.kind === 'xmlNameBoundary');
  assert.equal(cases.length, 14);
  for (const v of cases) {
    assert.equal(isXmlNcName(v.name), v.verified, v.name);
    let parsed = false;
    try { parsed = parseXml(`<${v.name}/>`).local === v.name; } catch { }
    assert.equal(parsed, v.parsed, v.name);
    if (!v.parsed) assert.throws(() => parseXml(`<Root ${v.name}='value'/>`));
  }
});
