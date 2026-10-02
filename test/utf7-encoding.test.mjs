import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';

test('native UTF-7 matches C# direct/shifted characters and every UTF-16 code-unit encoding', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(v => v.kind === 'utf7Encoding'); assert.equal(cases.length, 13);
  for (const vector of cases) assert.equal(encodeText(String.fromCharCode(...vector.units), 'utf-7').toString('hex'), vector.hex);
  const tables = vectors.filter(v => v.kind === 'utf7EncodeTable'); assert.equal(tables.length, 1);
  assert.equal(tables[0].entries.length, 65536);
  for (let unit = 0; unit <= 65535; unit++) assert.equal(encodeText(String.fromCharCode(unit), 'utf-7').toString('base64'), tables[0].entries[unit]);
});

test('native UTF-7 matches C# decoding of shifts, raw surrogates, truncation and all invalid byte values', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'utf7Decoding');
  assert.equal(cases.length, 853);
  for (const vector of cases) {
    const decoded = decodeText(Buffer.from(vector.hex, 'hex'), 'utf-7');
    assert.deepEqual(Array.from({ length: decoded.length }, (_, i) => decoded.charCodeAt(i)), vector.units, vector.hex);
  }
});
