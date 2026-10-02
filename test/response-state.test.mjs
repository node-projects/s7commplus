import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const normalize = text => text.replaceAll('\r\n', '\n');
function encode(value) {
  if (value == null) return null;
  const output = new driver.Writer(); value.serialize(output); return output.build().toString('hex');
}
function state(response) {
  let diagnostic = null, diagnosticRejected = false;
  try { diagnostic = normalize(response.toString()); } catch { diagnosticRejected = true; }
  return {
    sequenceNumber: response.sequenceNumber, transportFlags: response.transportFlags,
    returnValue: response.returnValue.toString(), integrityId: response.integrityId, withIntegrityId: response.withIntegrityId,
    singleValue: encode(response.value), values: response.values == null ? null : [...response.values].map(([key, value]) => [key, encode(value)]),
    errorValues: response.errorValues == null ? null : [...response.errorValues].map(([key, value]) => [key, value.toString()]),
    exploreId: response.exploreId ?? null, objects: response.objects == null ? null : response.objects.map(object => normalize(object.toString())),
    objectIdCount: response.objectIdCount ?? null, objectIds: response.objectIds ?? null,
    responseObject: response.responseObject == null ? null : normalize(response.responseObject.toString()), diagnostic, diagnosticRejected,
  };
}

test('seven response classes preserve C# initialized, reused and partially decoded field state and ownership', () => {
  const initial = vectors.filter(v => v.kind === 'responseInitialization'); assert.equal(initial.length, 7);
  for (const vector of initial) assert.deepEqual(state(new driver[vector.name](2)), vector.expected, vector.name);
  const cases = vectors.filter(v => v.kind === 'responseState'); assert.ok(cases.length > 500);
  for (const vector of cases) {
    const response = new driver[vector.name](2); response.withIntegrityId = vector.integrity;
    if (vector.reuse) response.deserialize(new driver.Reader(Buffer.from(vector.seedHex, 'hex')));
    const referenceFields = ['values', 'errorValues', 'objects', 'objectIds', 'responseObject'];
    const refs = Object.fromEntries(referenceFields.map(field => [field, response[field]]));
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const description = `${vector.name}/${vector.reuse}/${vector.hex}`;
    if (vector.rejected) assert.throws(() => response.deserialize(reader), description);
    else assert.equal(response.deserialize(reader), vector.consumed, description);
    assert.equal(reader.offset, vector.position, description);
    assert.deepEqual(state(response), vector.expected, description);
    assert.deepEqual(Object.fromEntries(referenceFields.map(field => [field, response[field] === refs[field]])), vector.retained, description);
  }
});
