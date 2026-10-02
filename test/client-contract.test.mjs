import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusBrowseOptions } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('native client exposes actual C# public method/property inventory with TypeScript casing', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const contract = vectors.find(vector => vector.kind === 'clientContract'); assert.ok(contract);
  const client = new S7CommPlusClient({ address: 'unused' });
  assert.equal(client.constructor.name, contract.className);
  const camelCase = name => name[0].toLowerCase() + name.slice(1);
  for (const method of contract.methods)
    assert.equal(typeof (method.isStatic ? S7CommPlusClient : client)[camelCase(method.name)], 'function', method.name);
  for (const property of contract.properties) assert.ok(camelCase(property) in client, property);
  assert.deepEqual(contract.methods.filter(method => method.name === 'BrowseAsync').map(method => method.parameters.length).sort(), [1, 2]);
  client.close();
});

test('client connected state matches C# across session presence, transport and every lifecycle state', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'clientConnectionState'); assert.equal(cases.length, 18);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'unused' });
    client.currentState = vector.state.toLowerCase();
    Object.defineProperty(client.protocolSession, 'isConnected', { value: vector.transportState === 'open' });
    assert.equal(client.isConnected, vector.isConnected, `${vector.state}/${vector.transportState}`);
    client.close();
  }
});

test('BrowseAsync cancellation-only and options overloads preserve defaults, snapshots and cancellation', async () => {
  const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client);
  const calls = [];
  client.protocolSession.browser.browse = async expand => { calls.push(expand); return { result: 0, varInfoList: [] }; };
  const controller = new AbortController();
  await client.browseAsync(controller.signal);
  const options = Object.assign(new S7CommPlusBrowseOptions(), { expandPrimitiveArrayElements: true });
  const pending = client.browseAsync(options, controller.signal);
  options.expandPrimitiveArrayElements = false; await pending;
  assert.deepEqual(calls, [false, true]);
  controller.abort();
  await assert.rejects(client.browseAsync(controller.signal), /abort/i);
  await assert.rejects(client.browseAsync(options, controller.signal), /abort/i);
  assert.deepEqual(calls, [false, true]); assert.throws(() => client.browseAsync(null), TypeError);
  client.close();
});
