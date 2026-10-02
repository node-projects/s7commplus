import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmAssociatedValue } from '../dist/index.js';
const number = text => text === 'Infinity' ? Infinity : text === '-Infinity' ? -Infinity : Number(text);

test('associated alarm scalars match C# casts, rounding, overflow and element-type conversions', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmAssociatedValue');
  assert.equal(cases.length, 185);
  const check = (fn, expected, numeric = false) => {
    if (expected === 'overflow') assert.throws(fn, RangeError);
    else if (numeric) assert.equal(fn(), number(expected));
    else assert.equal(String(fn()), expected);
  };
  for (const v of cases) {
    const value = new S7CommPlusAlarmAssociatedValue(v.type);
    value.setInt(BigInt(v.integer)); value.setBool(v.boolean); value.setReal(number(v.real)); value.setString('Grüße');
    assert.equal(value.isString, v.IsString); assert.equal(value.isReal, v.IsReal); assert.equal(value.getString(), v.text);
    check(() => value.getSignedInteger(), v.signed); check(() => value.getUnsignedInteger(), v.unsigned);
    // General floating-point diagnostics are tracked separately from numeric conversion parity.
    if (!value.isReal) assert.equal(value.toString(), v.diagnostic);
    for (const e of v.elements) { check(() => value.getIntegerByElementType(e.element), e.integer); check(() => value.getRealByElementType(e.element), e.real, true); }
  }
});
