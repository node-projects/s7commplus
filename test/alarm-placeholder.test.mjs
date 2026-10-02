import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmTextFormatter } from '../dist/alarming/alarm-text-formatter.js';
test('alarm placeholder grammar matches C# widths, precision, text lists, malformed and Unicode input', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmPlaceholder');
  assert.equal(cases.length, 338);
  for (const v of cases) {
    const result = S7CommPlusAlarmTextFormatter.tryParsePlaceholder(v.text, v.start);
    assert.deepEqual(result === null ? null : { ...result }, v.parsed, v.text);
  }
});

test('alarm integer formatting matches C# padding, Int32 overflow, sign extension and character filtering', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(v => v.kind === 'alarmIntegerFormat'); assert.equal(cases.length, 120);
  const f = S7CommPlusAlarmTextFormatter;
  for (const v of cases) {
    assert.equal(f.formatBinary(v.value, v.width), v.binary);
    assert.equal(f.formatDecimalSigned(v.value, v.width, v.pad), v.signed);
    assert.equal(f.formatDecimalUnsigned(v.value, v.width, v.pad), v.unsigned);
    assert.equal(f.formatHex(v.value, v.width), v.hex);
    assert.equal(f.formatAsString(v.value, v.width, v.pad), v.text);
    for (const e of v.signedElements) assert.equal(f.makeSigned(v.value, e.element), e.value);
  }
  const optional = vectors.filter(v => v.kind === 'alarmOptionalInteger'); assert.equal(optional.length, 10);
  for (const v of optional) assert.equal(f.parseOptionalInt(v.value), v.result);
});
