import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionState, ItemAddress, PlcTagInt, ValueInt } from '../dist/index.js';

test('write-disabled guards match C# endpoint, empty requests and pre-connection behavior', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'writeDisabled');
  assert.equal(cases.length, 12);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', port: vector.port }); let connects = 0, errors = 0, fault, items = null;
    client.protocolSession.connect = async () => { connects++; throw new Error('Unexpected connection'); };
    client.on('communicationError', () => { errors++; });
    try {
      if (vector.operation === 'addresses') items = (await client.writeAsync(vector.empty ? [] : [new ItemAddress('8A0E0001.1.1')], vector.empty ? [] : [new ValueInt(42)])).items.length;
      if (vector.operation === 'tags') items = (await client.writeAsync(vector.empty ? [] : [new PlcTagInt('tag', new ItemAddress(), 5)])).items.length;
      if (vector.operation === 'start') await client.startCpuAsync();
      if (vector.operation === 'stop') await client.stopCpuAsync();
    } catch (error) { fault = error; }
    assert.deepEqual({ items, errorType: fault?.name ?? null, message: fault?.message ?? null, endpoint: fault?.endpoint ?? null,
      errorOperation: fault?.operation ?? null, code: fault?.errorCode ?? null, state: S7CommPlusConnectionState[client.state], connects, errors },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'port', 'operation', 'empty'].includes(key))), JSON.stringify(vector));
    client.close();
  }
});
