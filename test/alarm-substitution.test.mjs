import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmTextFormatter } from '../dist/alarming/alarm-text-formatter.js';
import { invariantNumberCulture } from '../dist/internal/number-format.js';
import { S7CommPlusAlarmAssociatedValue, S7CommPlusAlarmAssociatedValues, ValueBlobArray, ValueBlob } from '../dist/index.js';
import { Ids } from '../dist/constants.js';
test('alarm substitution matches C# typed and packed values, unresolved placeholders and recursion', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmSubstitution');
  assert.equal(cases.length, 144);
  for (const v of cases) {
    let values = new S7CommPlusAlarmAssociatedValues();
    if (v.packed) values = S7CommPlusAlarmAssociatedValues.fromValueBlob(new ValueBlobArray([new ValueBlob(0, []), new ValueBlob(0, Buffer.from('ffffffff3fc00000', 'hex'))]));
    else { values.sd1 = new S7CommPlusAlarmAssociatedValue(Ids.TI_DINT); values.sd1.setInt(-17n); values.sd2 = new S7CommPlusAlarmAssociatedValue(Ids.TI_STRING); values.sd2.setString('Grüße'); }
    const calls = [];
    const resolve = (name, value, language) => { calls.push({ name, value: String(value), language }); return { nested: 'Value @1%04d@', cycle: '@1%t#cycle@', empty: '' }[name] ?? null; };
    assert.equal(S7CommPlusAlarmTextFormatter.formatWithCulture(v.text, values, 127, invariantNumberCulture, resolve), v.result, v.text);
    assert.deepEqual(calls, v.calls);
  }
  assert.equal(S7CommPlusAlarmTextFormatter.formatWithCulture('@1%d@', null, 127, invariantNumberCulture), '@1%d@');
});
