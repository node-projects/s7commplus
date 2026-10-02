import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'));

test('public quality, security, protocol and OMS constants expose every C# member', () => {
  const cases = vectors.filter(vector => vector.kind === 'publicConstants');
  assert.equal(cases.length, 12);
  for (const { name, members } of cases) {
    const actual = driver[name]; assert.ok(actual, `Missing public ${name}`);
    const namedMembers = Object.fromEntries(Object.entries(actual).filter(([key]) => !/^\d+$/.test(key)));
    assert.deepEqual(namedMembers, members, name);
  }
});
test('SiemensOmsEnumNames matches C# defined and unknown alarm message types', () => {
  const cases = vectors.filter(vector => vector.kind === 'omsAlarmMessageTypeName');
  assert.equal(cases.length, 10);
  for (const { value, name } of cases) assert.equal(driver.SiemensOmsEnumNames.alarmMessageTypeName(value), name);
});
