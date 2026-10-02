import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmAssociatedValues, ValueBlob, ValueBlobArray } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('associated blob slots and strings match C# including metadata slot and ten-value cutoff', () => {
  const cases = vectors.filter(v => v.kind === 'alarmAssociatedBlobs'); assert.equal(cases.length, 68);
  for (const v of cases) {
    const blobs = Array.from({ length: 12 }, (_, i) => new ValueBlob(i === v.position ? v.type : 0, i === v.position ? Buffer.from(v.hex, 'hex') : Buffer.alloc(0)));
    const values = S7CommPlusAlarmAssociatedValues.fromValueBlob(new ValueBlobArray(blobs));
    for (let i = 1; i <= 10; i++) {
      const actual = values.getValue(i), expected = v.slots[i - 1];
      if (expected === null) assert.equal(actual, null);
      else { assert.equal(actual.typeInfo, expected.type); assert.equal(actual.getString(), String.fromCharCode(...expected.textUnits)); assert.equal(String(actual.getSignedInteger()), expected.signed); assert.equal(actual.getReal(), Number(expected.real)); }
    }
    assert.equal(values.toString().replaceAll('\r\n', '\n'), String.fromCharCode(...v.diagnosticUnits));
    assert.equal(values.getValue(0), null); assert.equal(values.getValue(11), null);
  }
});
test('packed associated values match C# widths, signed accumulation and floating-point reinterpretation', () => {
  const cases = vectors.filter(v => v.kind === 'alarmPacked'); assert.equal(cases.length, 70);
  const blob = new ValueBlob(0, Buffer.from('ffffffff3fc00000', 'hex'));
  const values = S7CommPlusAlarmAssociatedValues.fromValueBlob(new ValueBlobArray([new ValueBlob(0, []), blob]));
  blob.getValue().fill(0); // packed payload is copied
  for (const v of cases) {
    assert.deepEqual(values.tryGetPackedStandardInteger(v.position, v.element), { success: v.integerOk, value: v.integer });
    assert.deepEqual(values.tryGetPackedStandardReal(v.position, v.element), { success: v.realOk, value: Number(v.real) });
  }
});
