import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';

const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null };
const entries = (values, box) => values == null ? null : [...values].map(([key, value]) => ({ key, value: box(value) }));
const box = value => value instanceof d.ValueDInt ? value.getValue() : value?.toString() ?? null;
const normalize = value => JSON.parse(JSON.stringify(value).replaceAll('\\r\\n', '\\n'));
const camelCase = value => Object.fromEntries(Object.entries(value).map(([key, item]) => [key[0].toLowerCase() + key.slice(1), item]));
function snapshot(owner) {
  let diagnostic = null, diagnosticError = null;
  try { diagnostic = owner.toString(); } catch (error) { diagnosticError = fault(error); }
  if (owner instanceof d.Notification) return {
    protocolVersion: owner.protocolVersion, subscriptionObjectId: owner.subscriptionObjectId,
    unknown2: owner.unknown2, unknown3: owner.unknown3, unknown4: owner.unknown4,
    notificationCreditTick: owner.notificationCreditTick, notificationSequenceNumber: owner.notificationSequenceNumber,
    subscriptionChangeCounter: owner.subscriptionChangeCounter, timestamp: owner.add1Timestamp.toString(),
    add1SubscriptionChangeCounter: owner.add1SubscriptionChangeCounter,
    values: entries(owner.values, box), errors: entries(owner.returnValues, value => value), online: entries(owner.onlineStatusTableValues, value => value),
    diagnostic, diagnosticError,
  };
  return {
    protocolVersion: owner.protocolVersion, sequenceNumber: owner.sequenceNumber, transportFlags: owner.transportFlags,
    returnValue: owner.returnValue.toString(), integrityId: owner.integrityId,
    ...(owner instanceof d.GetMultiVariablesResponse ? { values: entries(owner.values, box) } : {}),
    errors: entries(owner.errorValues, value => value.toString()), diagnostic, diagnosticError,
  };
}

test('response and notification dictionaries retain exact C# decoder errors, cursors, partial state and diagnostics for every selected prefix', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'modelDictionaryDecode');
  assert.ok(vectors.length > 6000);
  for (const v of vectors) {
    const owner = new d[v.type](2);
    if (v.mode === 'seeded') {
      if (owner.values) owner.values.set(128, new d.ValueDInt(99));
      if (owner.errorValues) owner.errorValues.set(128, 99n);
      if (owner.returnValues) owner.returnValues.set(128, 0x13);
      if (owner.onlineStatusTableValues) owner.onlineStatusTableValues.set(128, 99);
    }
    if (v.mode === 'nullValues') owner.values = null;
    if (v.mode === 'nullErrors') owner.errorValues = null;
    if (v.mode === 'nullReturnValues') owner.returnValues = null;
    if (v.mode === 'nullOnline') owner.onlineStatusTableValues = null;
    const fields = ['values', 'errorValues', 'returnValues', 'onlineStatusTableValues'];
    const references = fields.map(field => owner[field]);
    const input = new d.Reader(Buffer.from(v.hex, 'hex')); let reportedLength = null, error = null;
    try { reportedLength = owner.deserialize(input); } catch (failure) { error = fault(failure); }
    assert.deepEqual(normalize({ reportedLength, position: input.offset, error, snapshot: snapshot(owner) }),
      normalize({ reportedLength: v.reportedLength, position: v.position, error: v.error, snapshot: camelCase(v.snapshot) }), JSON.stringify([v.type, v.key, v.layout, v.mode, v.hex]));
    fields.forEach((field, i) => assert.equal(owner[field], references[i], `${v.type}/${v.mode}/${field}: decoder retains the dictionary field`));
  }
});
