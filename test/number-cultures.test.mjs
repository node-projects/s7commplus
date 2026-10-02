import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmTextFormatter } from '../dist/alarming/alarm-text-formatter.js';
import { invariantNumberCulture } from '../dist/internal/number-format.js';
import { S7CommPlusAlarmAssociatedValues, S7CommPlusAlarmAssociatedValue } from '../dist/index.js';
import { Ids } from '../dist/constants.js';
test('language-ID number data agrees with the C# culture catalog', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'numberCulture');
  assert.ok(cases.length > 300);
  const values = new S7CommPlusAlarmAssociatedValues(); values.sd1 = new S7CommPlusAlarmAssociatedValue(Ids.TI_LREAL); values.sd1.setReal(1.5);
  for (const v of cases) {
    assert.deepEqual(S7CommPlusAlarmTextFormatter.getCulture(v.id), v.culture, String(v.id));
    assert.equal(S7CommPlusAlarmTextFormatter.format('@1%.2f@', values, v.id), '1' + v.culture.decimalSeparator + '5');
  }
  assert.deepEqual(S7CommPlusAlarmTextFormatter.getCulture(2147483647), invariantNumberCulture);
  for (const id of [0, -1]) assert.throws(() => S7CommPlusAlarmTextFormatter.format('@1%f@', values, id), RangeError);
  assert.equal(S7CommPlusAlarmTextFormatter.format('', values, 0), '');
  assert.equal(S7CommPlusAlarmTextFormatter.format('text', null, 0), 'text');
});
