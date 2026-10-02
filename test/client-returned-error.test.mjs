import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionState, ItemAddress, ValueDInt } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('public returned errors match C# endpoint, detail, type, state and communication events', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'clientReturnedError');
  assert.equal(cases.length, 72);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', port: 12345, enableWrites: true }); mockConnectedSession(client);
    client.protocolSession.createTransport({ address: 'plc', port: 12345, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    client.protocolSession.lastErrorDetail = vector.detail;
    client.protocolSession.getCpuInfo = async () => ({ result: vector.code, cpuInfo: null });
    client.protocolSession.browseVariables = async () => ({ result: vector.code, varInfoList: null });
    client.protocolSession.readValues = async () => ({ result: vector.code, values: [], errors: [] });
    client.protocolSession.writeValues = async () => ({ result: vector.code, errors: [] });
    client.protocolSession.setCpuOperatingState = async () => vector.code;
    let errors = 0, fault; client.on('communicationError', () => { errors++; });
    try {
      if (vector.operation === 'GetCpuInfo') await client.getCpuInfoAsync();
      if (vector.operation === 'Browse') await client.browseAsync();
      if (vector.operation === 'Read') await client.readAsync([new ItemAddress('8A0E0001.1.1')]);
      if (vector.operation === 'Write') await client.writeAsync([new ItemAddress('8A0E0001.1.1')], [new ValueDInt(42)]);
      if (vector.operation === 'StartCpu') await client.startCpuAsync();
      if (vector.operation === 'StopCpu') await client.stopCpuAsync();
    } catch (error) { fault = error; }
    assert.ok(fault);
    assert.deepEqual({ message: fault.message, errorType: fault.name, errorOperation: fault.operation, error: fault.errorCode,
      endpoint: fault.endpoint, transient: fault.isTransient, state: S7CommPlusConnectionState[client.state], errors },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'operation', 'code', 'detail'].includes(key))), JSON.stringify(vector));
    client.close();
  }
});

test('symbol resolution and comment parsing exceptions match C# diagnostics', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'clientSymbolException');
  assert.equal(cases.length, 4);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', port: 12345 }); mockConnectedSession(client);
    client.protocolSession.getPlcTagBySymbol = async () => {
      if (vector.mode === 'missing') return null;
      if (vector.mode === 'argument') throw Object.assign(new TypeError('invalid index'), { name: 'ArgumentException' });
      throw new Error('lookup failure');
    };
    client.protocolSession.getSymbolComments = async () => { throw new Error('XML failure'); };
    let errors = 0, failure; client.on('communicationError', () => { errors++; });
    try { await (vector.mode === 'comments' ? client.getSymbolCommentsAsync(1) : client.getTagBySymbolAsync('Tag[2]')); }
    catch (error) { failure = error; }
    assert.deepEqual({ message: failure.message, endpoint: failure.endpoint, operation: failure.operation, code: failure.errorCode,
      transient: failure.isTransient, errorType: failure.name, causeMessage: failure.cause?.message ?? null,
      state: S7CommPlusConnectionState[client.state], errors },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'mode'].includes(key))));
    client.close();
  }
});
