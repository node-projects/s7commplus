import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, ItemAddress, ValueDInt, S7CommPlusWriteDisabledException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('address read/write overloads preserve C# item ordering, missing results and address identity', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => ['clientAddressRead', 'clientAddressWrite'].includes(vector.kind)); assert.equal(cases.length, 20);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'unused', enableWrites: true }); mockConnectedSession(client);
    const addresses = [0, 1, 2].map(index => new ItemAddress(`8A0E0001.1.${index}`));
    const errors = [0n, 7n, 0xffffffffffffffffn, 99n, 100n].slice(0, vector.errorCount);
    client.protocolSession.readValues = async received => {
      assert.deepEqual(received, addresses);
      return { result: 0, values: Array.from({ length: vector.valueCount }, (_, index) => new ValueDInt(index + 1)), errors };
    };
    const values = addresses.map(() => new ValueDInt(42));
    client.protocolSession.writeValues = async (received, written) => {
      assert.deepEqual(received, addresses); assert.deepEqual(written, values); return { result: 0, errors };
    };
    const reply = vector.kind === 'clientAddressRead' ? await client.readAsync(new Set(addresses)) : await client.writeAsync(new Set(addresses), values);
    assert.deepEqual(reply.items.map(item => item.itemError.toString()), vector.itemErrors);
    assert.deepEqual(reply.items.map((item, index) => item.address === addresses[index]), vector.identities);
    if (vector.hasValues) assert.deepEqual(reply.items.map(item => item.value !== null), vector.hasValues);
    client.close();
  }
});

test('address writes validate collections, snapshot enumeration, return empty results and enforce write opt-in', async () => {
  const disabled = new S7CommPlusClient({ address: 'unused' });
  assert.deepEqual((await disabled.writeAsync([], [])).items, []);
  await assert.rejects(disabled.writeAsync(null, []), TypeError);
  await assert.rejects(disabled.writeAsync([], null), TypeError);
  await assert.rejects(disabled.writeAsync([], [new ValueDInt(1)]), /counts must match/);
  const address = ItemAddress.datablock(1, 2), value = new ValueDInt(42);
  await assert.rejects(disabled.writeAsync([address], [value]), S7CommPlusWriteDisabledException);
  disabled.close();
  const client = new S7CommPlusClient({ address: 'unused', enableWrites: true }); mockConnectedSession(client);
  const addresses = [address], values = [value]; let calls = 0;
  client.protocolSession.writeValues = async (received, written) => {
    calls++; assert.deepEqual(received, [address]); assert.deepEqual(written, [value]); return { result: 0, errors: [0n] };
  };
  const pending = client.writeAsync(addresses, values); addresses.length = values.length = 0;
  assert.equal((await pending).items[0].address, address); assert.equal(calls, 1);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(client.writeAsync([address], [value], controller.signal), /abort/i);
  assert.equal(calls, 1); client.close();
});

test('address overloads preserve native failure operation names and never retry uncertain writes', async () => {
  for (const operation of ['Read', 'Write']) {
    const client = new S7CommPlusClient({ address: 'unused', enableWrites: true, autoReconnect: operation === 'Write' }); mockConnectedSession(client);
    const address = ItemAddress.datablock(1, 2); let calls = 0;
    const fail = async () => { calls++; return { result: S7Consts.errTCPDataSend, values: [], errors: [] }; };
    client.protocolSession.readValues = client.protocolSession.writeValues = fail;
    await assert.rejects(operation === 'Read' ? client.readAsync([address]) : client.writeAsync([address], [new ValueDInt(42)]),
      error => error.operation === operation && error.errorCode === S7Consts.errTCPDataSend);
    assert.equal(calls, 1); client.close();
  }
});
