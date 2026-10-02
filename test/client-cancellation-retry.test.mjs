import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusSecurityMode, S7CommPlusConnectionState, S7CommPlusConnectionException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

test('canceled automatic read retry follows C# disconnect/reconnect errors and state ordering', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientCancellationRetry');
  assert.equal(cases.length, 2);
  for (const vector of cases) for (const typedReason of [false, true]) {
    const options = new S7CommPlusClientOptions(); options.address = 'plc'; options.autoReconnect = true;
    options.securityMode = S7CommPlusSecurityMode.Tls; options.requestTimeout = 5000;
    const client = new S7CommPlusClient(options), controller = new AbortController(), states = [], errors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => errors.push({ operation: args.exception.operation, code: args.exception.errorCode }));
    let connects = 0, reads = 0, release, start, finish;
    const blocked = new Promise(resolve => { release = resolve; });
    const started = new Promise(resolve => { start = resolve; });
    const completed = new Promise(resolve => { finish = resolve; });
    client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
      connects++; beforeAttempt?.();
      const wire = client.protocolSession.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
      client.protocolSession.setSessionIds(connects === 1 ? 42 : 99, connects === 1 ? 43 : 100);
    };
    client.protocolSession.getCpuInfo = async () => {
      reads++; start();
      try { await blocked; if (vector.lateReadFailure) throw new Error('late read failure'); return { result: 0, cpuInfo: {} }; }
      finally { finish(); }
    };
    client.protocolSession.deleteObject = async () => 0;
    let timer;
    try {
      await client.connectAsync();
      const operation = client.getCpuInfoAsync(controller.signal).then(() => null, error => error);
      await started;
      if (typedReason) controller.abort(new S7CommPlusConnectionException('Caller', 'custom', S7Consts.errCliAccessDenied, false, 'caller reason'));
      else controller.abort();
      const error = await operation;
      assert.equal(error?.name ?? null, vector.errorType);
      assert.equal(error?.errorCode ?? null, vector.code); assert.equal(error?.operation ?? null, vector.operation);
      assert.equal(error?.isTransient ?? null, vector.transient); assert.equal(error?.message ?? null, vector.message);
      assert.equal(error.cause, controller.signal.reason);
      assert.equal(S7CommPlusConnectionState[client.state], vector.cancellationState);
      assert.equal(client.isConnected, vector.cancellationConnected);
      await Promise.race([client.connectAsync(), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Canceled retry still owns the operation gate')), 2000);
      })]); clearTimeout(timer);
      release(); await completed; await nextTurn();
      assert.equal(S7CommPlusConnectionState[client.state], vector.state);
      assert.equal(client.isConnected, vector.connected);
      assert.deepEqual(states, vector.states); assert.deepEqual(errors, vector.errors);
      assert.equal(connects, vector.factories); assert.equal(reads, 1);
    } finally { clearTimeout(timer); release(); await client.disposeAsync(); }
  }
});
