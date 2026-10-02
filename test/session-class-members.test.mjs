import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { PObject } from '../dist/index.js';
const contracts = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).find(v => v.kind === 'driverClassContracts');

test('C# raw protocol-session browsing and CPU-control boundaries retain native equivalents', async () => {
  const contract = contracts.classes.find(type => type.name === 'S7CommPlusProtocolSession');
  for (const name of ['Browse', 'getTypeInfoByRelId', 'SetPlcOperatingState']) assert.ok(contract.methods.includes(name));
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  const calls = [], result = { result: 17, varInfoList: [] }, object = new PObject(42, 7, 0);
  session.browser.browse = async expand => { calls.push(expand); return result; };
  session.browser.getTypeInfoByRelId = async id => { assert.equal(id, 42); return object; };
  assert.equal(await session.browse(), result); assert.equal(await session.browse(false), result);
  assert.equal(await session.browseVariables(), result); assert.equal(await session.browseVariables(true), result);
  assert.deepEqual(calls, [true, false, false, true]); assert.equal(await session.getTypeInfoByRelId(42), object);
  const control = [];
  session.protocolControl = { setPlcOperatingState: async state => { control.push(state); return 99; } };
  assert.equal(await session.setPlcOperatingState(1), 99); assert.equal(await session.setCpuOperatingState(3), 99);
  assert.deepEqual(control, [1, 3]);
});
