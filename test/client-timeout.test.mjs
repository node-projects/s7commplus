import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusTimeoutException } from '../dist/index.js';
import { formatTimeSpanMilliseconds } from '../dist/internal/time-span-compatibility.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('client timeout endpoint and TimeSpan messages match the actual C# wrapper', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientTimeout');
  assert.equal(cases.length, 52);
  for (const vector of cases) {
    assert.equal(`${vector.operation} timed out after ${formatTimeSpanMilliseconds(vector.milliseconds)}.`, vector.message);
    if (vector.milliseconds > 25) continue;
    for (const wrapper of ['runWithTimeoutAsync', 'runOperationAttempt']) {
      const client = new S7CommPlusClient({ address: 'plc', port: vector.port });
      let failure;
      try { await client[wrapper](vector.operation, () => new Promise(() => {}), vector.milliseconds, false); }
      catch (error) { failure = error; }
      assert.ok(failure instanceof S7CommPlusTimeoutException);
      assert.deepEqual({ errorType: failure.name, message: failure.message, endpoint: failure.endpoint,
        errorOperation: failure.operation, code: failure.errorCode, transient: failure.isTransient },
      { errorType: vector.errorType, message: vector.message, endpoint: vector.endpoint,
        errorOperation: vector.errorOperation, code: vector.code, transient: vector.transient }, wrapper);
      client.close();
    }
  }
});

test('fractional nested timeout scopes round protocol budgets and restore defaults like C#', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientTimeoutScopePrecision');
  assert.equal(cases.length, 3);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', requestTimeout: 321.75 }); mockConnectedSession(client);
    const observed = [];
    client.protocolSession.getCpuInfo = async () => { observed.push(client.protocolSession.requestTimeoutMilliseconds); return { result: 0, cpuInfo: {} }; };
    await client.getCpuInfoAsync();
    await client.executeWithTimeoutAsync(vector.timeout, async () => {
      await client.getCpuInfoAsync();
      await client.executeWithTimeoutAsync(2345.25, () => client.getCpuInfoAsync());
      await client.getCpuInfoAsync();
    });
    await client.getCpuInfoAsync();
    assert.deepEqual(observed, vector.observed);
    assert.equal(client.protocolSession.requestTimeoutMilliseconds, vector.restoredTimeout);
    client.close();
  }
});

test('explicit read timeout is independent of the operation name and scopes override it', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientExplicitTimeout');
  assert.equal(cases.length, 8);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc', requestTimeout: 321, browseTimeout: 654 }); mockConnectedSession(client);
    const invoke = () => client.executeReadOperationAsync(vector.operation, async () => client.protocolSession.requestTimeoutMilliseconds, undefined, vector.timeout);
    const observed = await (vector.scoped ? client.executeWithTimeoutAsync(987.125, invoke) : invoke());
    assert.equal(observed, vector.observed); assert.equal(client.protocolSession.requestTimeoutMilliseconds, vector.restoredTimeout);
    client.close();
  }
});
