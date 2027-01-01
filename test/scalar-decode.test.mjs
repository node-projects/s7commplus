import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PValue, Reader, Writer, decodeValue, encodeValue, ValueRealArray, ValueLRealArray } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'scalarDecode');

function checkDecode(vector, compatibility = false) {
  const reader = new Reader(Buffer.from(vector.hex, 'hex'));
  let encoded = null, failure;
  try {
    const output = new Writer();
    if (compatibility) encodeValue(decodeValue(reader, vector.fixedWidth), output);
    else PValue.deserialize(reader, vector.fixedWidth).serialize(output);
    encoded = output.build().toString('hex');
  } catch (error) { failure = error; }
  assert.deepEqual({ encoded, rejected: !!failure, position: reader.offset,
    errorType: failure?.name ?? null, message: failure?.message ?? null },
    { encoded: vector.encoded, rejected: vector.rejected, position: vector.position,
      errorType: vector.errorType, message: vector.message },
    `${compatibility}/${vector.name}/${vector.fixedWidth}/${vector.flags}/${vector.hex}`);
}
test('native arrays and sparse values match C# short counts, payload defaults and cursor consumption', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'collectionDecode');
  assert.equal(cases.length, 4907);
  for (const vector of cases) checkDecode(vector);
});

test('compact collection reads retain native payloads, duplicate-key evaluation order and exact C# failures', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'collectionDecode');
  assert.equal(cases.length, 4907);
  for (const vector of cases) checkDecode(vector, true);
});
test('decoded floating arrays retain NaN wire bits through constructor copies and allow indexed mutation', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'floatValueBits');
  for (const name of ['Real', 'LReal']) {
    const nan = name === 'Real' ? '7fc00001' : '7ff8000000000001';
    const vector = cases.find(v => v.name === name && v.flags === 16 && !v.fixedWidth && v.hex.endsWith(nan) && !v.rejected);
    assert.ok(vector);
    const decoded = PValue.deserialize(new Reader(Buffer.from(vector.hex, 'hex')));
    assert.ok(Number.isNaN(decoded.getValue()[0]));
    const Copy = name === 'Real' ? ValueRealArray : ValueLRealArray;
    const copy = new Copy(decoded.getValue(), decoded.flags);
    decoded.getValue()[0] = 1.25;
    const retained = new Writer(); copy.serialize(retained); assert.equal(retained.build().toString('hex'), vector.encoded);
    const modified = new Writer(); decoded.serialize(modified);
    const expected = Buffer.from(vector.encoded, 'hex');
    if (name === 'Real') expected.writeFloatBE(1.25, 3); else expected.writeDoubleBE(1.25, 3);
    assert.deepEqual(modified.build(), expected);
  }
});
test('native scalar value classes match actual C# complete and truncated payloads in VLQ and fixed-width modes', () => {
  assert.equal(vectors.length, 1380);
  for (const vector of vectors) checkDecode(vector);
});

test('compact scalar reads retain native C# payload defaults, wire bits, cursors and exact failures', () => {
  assert.equal(vectors.length, 1380);
  for (const vector of vectors) checkDecode(vector, true);
});

test('native and compact floating values preserve actual C# scalar/array wire bits and constructor copies', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'floatValueBits');
  assert.equal(cases.length, 336);
  for (const vector of cases) {
    checkDecode(vector); checkDecode(vector, true);
    if (!(vector.flags & 0x30)) continue;
    const output = PValue.deserialize(new Reader(Buffer.from(vector.hex, 'hex')), vector.fixedWidth);
    const Copy = vector.name === 'Real' ? ValueRealArray : ValueLRealArray;
    const copy = new Copy(output.getValue(), vector.flags), writer = new Writer();
    copy.serialize(writer);
    assert.equal(writer.build().toString('hex'), vector.encoded, vector.hex);
  }
});
