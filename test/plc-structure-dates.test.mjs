import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcStructureXmlParser as Parser } from '../dist/internal/plc-structure-xml-parser.js';

test('PLC timestamp attributes match C# invariant dates, fractions, timezone kinds and range failures', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'plcStructureDate');
  assert.equal(vectors.length, 115);
  for (const v of vectors) {
    const element = { attributes: new Map([['LastModified', v.text]]) };
    const value = Parser.readDateAttribute(element, 'LastModified');
    assert.deepEqual(value && { ticks: String(value.ticks), kind: value.kind }, v.result, v.text);
  }
});
