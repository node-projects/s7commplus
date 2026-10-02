import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';
test('encoding-name lookup matches C# Unicode casing and rejected aliases', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'encodingNameLookup');
  assert.ok(vectors.length > 1600);
  for (const vector of vectors) {
    if (vector.error) {
      const error = vector.error === 'ArgumentNullException' ? TypeError : RangeError;
      assert.throws(() => encodeText('Grüße 😀', vector.name), error, String(vector.name));
      assert.throws(() => decodeText(Buffer.from([65]), vector.name), error, String(vector.name));
    } else {
      assert.equal(encodeText('Grüße 😀', vector.name).toString('hex'), vector.hex, vector.name);
      assert.equal(decodeText(Buffer.from(vector.hex, 'hex'), vector.name), decodeText(Buffer.from(vector.hex, 'hex'), vector.name.toLowerCase()), vector.name);
    }
  }
});
test('Native string encodings match C# substitutions and UTF-16 surrogate handling', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const tables = vectors.filter(v => v.kind === 'encodingTable'); assert.equal(tables.length, 2);
  for (const v of tables) {
    const expected = Buffer.from(v.base64, 'base64');
    for (let unit = 0; unit <= 65535; unit++) assert.deepEqual(encodeText(String.fromCharCode(unit), v.name), expected.subarray(unit, unit + 1));
  }
  const cases = vectors.filter(v => v.kind === 'encoding'); assert.equal(cases.length, 56);
  for (const v of cases) {
    const bytes = encodeText(String.fromCharCode(...v.units), v.name);
    assert.equal(bytes.toString('hex'), v.hex, v.name + ':' + v.units);
    assert.equal(decodeText(bytes, v.name), v.decoded);
  }
});

test('UTF-32 byte order, invalid scalars and every truncated prefix match C# decoding', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'encodingDecode');
  assert.equal(vectors.length, 110);
  for (const vector of vectors) {
    const decoded = decodeText(Buffer.from(vector.hex, 'hex'), vector.name);
    assert.deepEqual(Array.from({ length: decoded.length }, (_, i) => decoded.charCodeAt(i)), vector.units, `${vector.name}:${vector.hex}`);
  }
});

test('all captured C# encoding aliases retain lookup, byte and case behavior', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'encodingAlias');
  assert.equal(vectors.length, 406);
  for (const vector of vectors) for (const name of [vector.name, vector.name.toUpperCase()]) {
    const encoded = encodeText('Grüße 😀', name);
    assert.equal(encoded.toString('hex'), vector.hex, name);
    const decoded = decodeText(encoded, name);
    assert.deepEqual(Array.from({ length: decoded.length }, (_, i) => decoded.charCodeAt(i)), vector.units, name);
    assert.throws(() => encodeText('A', ' ' + name), RangeError);
    assert.throws(() => encodeText('A', name + ' '), RangeError);
  }
});

test('native single-byte code pages match every C# UTF-16 mapping, byte decode and captured alias', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const tables = vectors.filter(v => v.kind === 'codePageTable'); assert.equal(tables.length, 95);
  const framework = JSON.parse(readFileSync(new URL('./framework-code-pages-review.json', import.meta.url)));
  assert.equal(framework.length, tables.length);
  for (const vector of tables) {
    const expected = Buffer.from(vector.encodeBase64, 'base64');
    const reviewed = framework.find(v => v.codePage === vector.codePage); assert.ok(reviewed, vector.name);
    assert.equal(createHash('sha256').update(expected).digest('hex'), reviewed.encodeHash, vector.name);
    assert.deepEqual(vector.decodeUnits, reviewed.decodeUnits, vector.name);
    for (let unit = 0; unit <= 65535; unit++) assert.deepEqual(encodeText(String.fromCharCode(unit), vector.name), expected.subarray(unit, unit + 1));
    const decoded = decodeText(Uint8Array.from({ length: 256 }, (_, i) => i), vector.name);
    assert.deepEqual(Array.from({ length: decoded.length }, (_, i) => decoded.charCodeAt(i)), vector.decodeUnits);
    for (const alias of vector.aliases) {
      assert.deepEqual(encodeText('Grüße 😀', alias.toUpperCase()), encodeText('Grüße 😀', vector.name), alias);
      assert.equal(decodeText(Uint8Array.from({ length: 256 }, (_, i) => i), alias), decoded, alias);
    }
  }
  const cases = vectors.filter(v => v.kind === 'codePageEncoding'); assert.equal(cases.length, 950);
  for (const vector of cases) {
    const encoded = encodeText(String.fromCharCode(...vector.units), vector.name);
    assert.equal(encoded.toString('hex'), vector.hex);
    const decoded = decodeText(encoded, vector.name);
    assert.deepEqual(Array.from({ length: decoded.length }, (_, i) => decoded.charCodeAt(i)), vector.decodedUnits);
  }
  for (const name of ['__proto__', 'constructor', 'toString']) {
    assert.throws(() => encodeText('A', name), RangeError); assert.throws(() => decodeText(Buffer.from([65]), name), RangeError);
  }
});
