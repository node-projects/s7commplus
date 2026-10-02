import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, ItemAddress, PlcTagDInt, ValueDInt, S7CommPlusCommunicationResourceSnapshot } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';
import { S7Consts } from '../dist/net/errors.js';
import { VarInfo, Softdatatype, S7CommPlusArrayDimension } from '../dist/index.js';
import { S7CommPlusProtocolSymbols } from '../dist/internal/protocol-symbols.js';

test('tag client batches, missing item errors and tag updates match actual C# methods', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'clientTagBatch'); assert.equal(cases.length, 80);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'unused', enableWrites: true }); mockConnectedSession(client);
    const tags = Array.from({ length: vector.count }, (_, index) => {
      const tag = new PlcTagDInt(`Tag${index}`, new ItemAddress(`8A0E0001.1.${index.toString(16)}`), 0);
      tag.value = 10 + index; return tag;
    });
    const batches = [];
    client.protocolSession.getCommunicationResources = async () => ({ result: 0,
      resources: Object.assign(new S7CommPlusCommunicationResourceSnapshot(), { tagsPerReadRequestMax: vector.limit, tagsPerWriteRequestMax: vector.limit }) });
    const process = addresses => {
      const indices = addresses.map(address => tags.findIndex(tag => tag.address === address)); batches.push(indices);
      return indices.slice(0, indices.length - (vector.shortened ? 1 : 0));
    };
    const errors = indices => indices.map(index => index % 5 === 4 ? 7n : 0n);
    client.protocolSession.readValues = async addresses => {
      const indices = process(addresses); return { result: 0, values: indices.map(index => new ValueDInt(100 + index)), errors: errors(indices) };
    };
    client.protocolSession.writeValues = async (addresses, values) => {
      assert.deepEqual(values.map(value => value.getValue()), addresses.map(address => 10 + tags.findIndex(tag => tag.address === address)));
      const indices = process(addresses); return { result: 0, errors: errors(indices) };
    };
    if (vector.limit >= 0) await client.getCommunicationResourcesAsync();
    const reply = vector.write ? await client.writeAsync(tags) : await client.readAsync(tags);
    const context = JSON.stringify({ count: vector.count, limit: vector.limit, shortened: vector.shortened, write: vector.write });
    assert.deepEqual(batches, vector.batches, context);
    assert.deepEqual(reply.items.map(item => item.itemError.toString()), vector.itemErrors, context);
    assert.deepEqual(tags.map(tag => tag.value), vector.values, context);
    assert.deepEqual(tags.map(tag => (vector.write ? tag.lastWriteError : tag.lastReadError).toString()), vector.lastErrors, context);
    client.close();
  }
});

test('later tag batch failures preserve final tag state and uncertain writes are not retried', async () => {
  for (const write of [false, true]) {
    const client = new S7CommPlusClient({ address: 'unused', enableWrites: true, autoReconnect: write }); mockConnectedSession(client);
    client.tagsPerReadRequestMax = client.tagsPerWriteRequestMax = 2;
    const tags = [0, 1, 2].map(index => {
      const tag = new PlcTagDInt(`Tag${index}`, ItemAddress.datablock(1, index)); tag.value = 10 + index; return tag;
    });
    let calls = 0;
    client.protocolSession.readValues = async addresses => ({ result: ++calls === 2 ? S7Consts.errTCPDataReceive : 0,
      values: addresses.map(() => new ValueDInt(100)), errors: addresses.map(() => 0n) });
    client.protocolSession.writeValues = async addresses => ({ result: ++calls === 2 ? S7Consts.errTCPDataSend : 0,
      errors: addresses.map(() => 0n) });
    await assert.rejects(write ? client.writeAsync(tags) : client.readAsync(tags), error => error.operation === (write ? 'WriteTags' : 'ReadTags'));
    assert.equal(calls, 2); assert.deepEqual(tags.map(tag => tag.value), [10, 11, 12]);
    assert.deepEqual(tags.map(tag => write ? tag.lastWriteError : tag.lastReadError), [0n, 0n, 0n]); client.close();
  }
});

test('queued aggregate writes prepare current values inside the serialized operation and span client batches', async () => {
  const client = new S7CommPlusClient({ address: 'unused', enableWrites: true }); mockConnectedSession(client);
  client.tagsPerWriteRequestMax = 2;
  const aggregate = S7CommPlusProtocolSymbols.createResolvedPlcTag(Object.assign(new VarInfo(), {
    name: 'DB.Array', accessSequence: '8A0E0001.F', softdatatype: Softdatatype.S7COMMP_SOFTDATATYPE_DINT,
    arrayElementCount: 3, arrayDimensions: [new S7CommPlusArrayDimension(-1, 3)] }));
  aggregate.value = [1, 2, 3]; let release;
  client.queue = new Promise(resolve => { release = resolve; });
  const batches = [];
  client.protocolSession.writeValues = async (_addresses, values) => {
    batches.push(values.map(value => value.getValue())); return { result: 0, errors: values.map(() => 0n) };
  };
  const pending = client.writeAsync([aggregate]); aggregate.value = [9, 8, 7]; release();
  const result = await pending; assert.deepEqual(batches, [[9, 8], [7]]);
  assert.equal(result.items.length, 1); assert.equal(result.items[0].isSuccess, true);
  assert.deepEqual(aggregate.aggregateElements.map(tag => tag.lastWriteError), [0n, 0n, 0n]); client.close();
});
