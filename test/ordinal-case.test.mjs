import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ordinalIgnoreCaseKey } from '../dist/internal/string-compatibility.js';
import { PlcStructureXmlParser } from '../dist/internal/plc-structure-xml-parser.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('ordinal dictionary keys match actual C# Unicode comparisons without multi-character expansion', () => {
  const cases = vectors.filter(v => v.kind === 'ordinalCase');
  assert.equal(cases.length, 14);
  for (const vector of cases) assert.equal(ordinalIgnoreCaseKey(vector.left) === ordinalIgnoreCaseKey(vector.right), vector.equal);
  const maps = vectors.filter(v => v.kind === 'ordinalCaseMap');
  assert.equal(maps.length, 1);
  for (const [source, target] of Object.entries(maps[0].mapping))
    assert.equal(ordinalIgnoreCaseKey(String.fromCodePoint(Number(source))), String.fromCodePoint(target));
});
test('tag-table grouping and lookup retain the C# first entry for ordinal-equivalent names', () => {
  const cases = vectors.filter(v => v.kind === 'plcStructureOrdinal');
  assert.equal(cases.length, 11);
  for (const vector of cases) {
    const snapshot = PlcStructureXmlParser.createSnapshot(vector.xml);
    assert.deepEqual(JSON.parse(JSON.stringify(snapshot.structure)), vector.structure);
    assert.equal(snapshot.programChangeMarker.tagTableCount, vector.tagTableCount);
  }
});
