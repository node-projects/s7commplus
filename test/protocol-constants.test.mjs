import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('native protocol and legacy constant containers and enums match all C# members', () => {
  const cases = vectors.filter(v => v.kind === 'protocolConstants'); assert.equal(cases.length, 8);
  for (const vector of cases) {
    const actual = driver[vector.name]; assert.ok(actual, vector.name);
    const members = Object.fromEntries(Object.entries(vector.members).map(([name]) => [name, actual[vector.isEnum ? name : name[0].toLowerCase() + name.slice(1)]]));
    assert.deepEqual(members, vector.members, vector.name);
    const names = Object.getOwnPropertyNames(actual).filter(name => vector.isEnum ? !/^\d+$/.test(name) : !['length', 'name', 'prototype'].includes(name));
    assert.equal(names.length, Object.keys(vector.members).length, vector.name);
  }
});

test('native Net.Error symbolic lookup matches C# for every constant and unknown codes', () => {
  const cases = vectors.filter(v => v.kind === 'netErrorName'); assert.ok(cases.length > 70);
  assert.equal(driver.S7NetError.name, 'Error');
  for (const vector of cases) assert.equal(driver.S7NetError.getErrorText(vector.code), vector.text);
  assert.equal(driver.S7NetError.getErrorText(0), null);
});
