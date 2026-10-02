import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmTextFormatter } from '../dist/alarming/alarm-text-formatter.js';
test('alarm floating-point formatting matches C# culture symbols, rounding and scientific notation', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmFloatFormat');
  assert.equal(cases.length, 816);
  for (const v of cases) {
    const bytes = Buffer.alloc(8); bytes.writeBigInt64BE(BigInt(v.value)); const value = bytes.readDoubleBE();
    const call = () => S7CommPlusAlarmTextFormatter.formatFloatingPoint(value, v.precision, v.width, v.pad, v.culture);
    if (v.threw) assert.throws(call, RangeError); else assert.equal(call(), v.result, JSON.stringify(v));
  }
});
