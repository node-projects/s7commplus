import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusSecurityMode, S7CommPlusConnectionState, S7CommPlusConnectionException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

test('active cancellation matches C# errors, gate release, state and late-completion behavior', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientActiveCancellation');
  assert.equal(vectors.length, 8);
  for (const vector of vectors) for (const typedReason of [false, true]) {
    const options = new S7CommPlusClientOptions(); options.address = 'plc'; options.writeEnabled = true;
    options.autoReconnect = false; options.securityMode = S7CommPlusSecurityMode.Tls; options.requestTimeout = 5000;
    const client = new S7CommPlusClient(options), controller = new AbortController(), states = [], errors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => errors.push(args.exception.errorCode));
    let release, finish, start, connects = 0;
    const blocked = new Promise(resolve => { release = resolve; });
    const completed = new Promise(resolve => { finish = resolve; });
    const started = new Promise(resolve => { start = resolve; });
    const block = async () => {
      start();
      try { await blocked; if (vector.lateFailure) throw new Error('late cancellation failure'); }
      finally { finish(); }
    };
    client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
      beforeAttempt?.(); connects++;
      const wire = client.protocolSession.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
      client.protocolSession.setSessionIds(connects === 1 ? 42 : 99, connects === 1 ? 43 : 100);
      if (connects === 1 && vector.mode === 'connect') await block();
    };
    client.protocolSession.getCpuInfo = async () => { await block(); return { result: 0, cpuInfo: {} }; };
    client.protocolSession.setCpuOperatingState = async () => { await block(); return 0; };
    client.protocolSession.deleteObject = async id => { if (id === 42 && vector.mode === 'disconnect') await block(); return 0; };
    let timer;
    try {
      if (vector.mode !== 'connect') await client.connectAsync();
      const operation = ({ connect: () => client.connectAsync(controller.signal), read: () => client.getCpuInfoAsync(controller.signal),
        write: () => client.startCpuAsync(controller.signal), disconnect: () => client.disconnectAsync(controller.signal) })[vector.mode]();
      const settled = operation.then(() => null, error => error);
      await started;
      if (typedReason) controller.abort(new S7CommPlusConnectionException('CallerReason', 'custom', S7Consts.errCliAccessDenied, false, 'caller reason'));
      else controller.abort();
      const error = await settled;
      assert.equal(error?.name ?? null, vector.errorType);
      assert.equal(error?.errorCode ?? null, vector.code); assert.equal(error?.operation ?? null, vector.operation);
      assert.equal(error?.isTransient ?? null, vector.transient); assert.equal(error?.message ?? null, vector.message);
      if (vector.cancellationCause) assert.equal(error.cause, controller.signal.reason);
      assert.equal(S7CommPlusConnectionState[client.state], vector.cancellationState);
      assert.equal(client.isConnected, vector.cancellationConnected);
      await Promise.race([client.connectAsync(), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Canceled operation still owns the gate')), 2000);
      })]);
      clearTimeout(timer);
      release(); await completed; await nextTurn();
      assert.equal(S7CommPlusConnectionState[client.state], vector.state);
      assert.equal(client.isConnected, vector.connected);
      assert.deepEqual(states, vector.states); assert.deepEqual(errors, vector.errors);
      assert.equal(connects, vector.factories);
    } finally { clearTimeout(timer); release(); await client.disposeAsync(); }
  }
});
