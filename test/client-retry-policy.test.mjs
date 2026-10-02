import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusConnectionException, ProtocolError } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_CLIENT_RETRY_POLICY_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error == null ? null : { type: error.name, message: error.message, operation: error.operation ?? null,
  code: error.errorCode ?? null, endpoint: error.endpoint ?? null, transient: error.isTransient ?? null, cause: error.cause?.message ?? null };
const rawFailure = phase => Object.assign(new Error(`${phase} raw failure.`), { name: 'InvalidOperationException' });

test('automatic read retry matches C# across initial/retry connection and disconnect failures, state and timeout scopes', async () => {
  const cases = vectors.filter(v => v.kind === 'clientRetryPolicy'); assert.equal(cases.length, 744);
  for (const v of cases) {
    const logs = [], sessions = [], attempts = [], states = [], errors = [];
    let calls = 0, running = false;
    const injection = new S7CommPlusConnectionException('Injected', 'retained', S7Consts.errCliAccessDenied,
      v.mode !== 'typedDenied' && v.mode !== 'secondTypedDenied', 'Retained protocol failure.');
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', port: 1102,
      requestTimeout: 321.25, autoReconnect: v.autoReconnect,
      logger: { log(level, message, error) { logs.push({ level, message, error: error?.message ?? null }); } } });
    const client = new S7CommPlusClient(options);
    function status(phase, selected) {
      if (selected.endsWith('Raw')) throw rawFailure(phase);
      if (selected.endsWith('Parser')) throw new ProtocolError(`${phase} parser failure.`);
      if (selected.endsWith('Typed')) throw injection;
      return selected.endsWith('Denied') ? S7Consts.errCliAccessDenied : S7Consts.errTCPConnectionReset;
    }
    client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
      beforeAttempt?.(); const session = { connects: 1, disconnects: 0 }; sessions.push(session);
      client.protocolSession.lastErrorDetail = `session ${sessions.length} detail`;
      const selected = calls === 0 ? 'initial' : 'retry';
      const result = running && v.mode.startsWith(selected) ? status('Connect', v.mode) : 0;
      if (result !== 0) return result;
      const wire = client.protocolSession.createTransport({ address: 'plc', port: 1102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
    };
    client.protocolSession.tryDisconnect = async () => {
      sessions.at(-1).disconnects++;
      return running && v.mode.startsWith('disconnect') ? status('Disconnect', v.mode) : 0;
    };
    if (v.initialState !== 'disconnected') await client.connectAsync();
    if (v.initialState === 'faulted') client.currentState = 'faulted';
    logs.length = 0; running = true;
    client.on('connectionStateChanged', args => states.push({ state: args.newState, fault: fault(args.exception) }));
    client.on('communicationError', args => errors.push({ fault: fault(args.exception), retained: args.exception === injection }));
    const action = async () => {
      calls++; attempts.push({ session: sessions.length, timeout: client.protocolSession.requestTimeoutMilliseconds });
      client.protocolSession.lastErrorDetail = `session ${sessions.length} detail`;
      const selected = calls === 1 ? v.mode : ({ twiceTransient: 'transient', secondDenied: 'denied', secondRaw: 'raw',
        secondTypedDenied: 'typedDenied', secondParser: 'parser', secondTimeout: 'timeout', secondRange: 'range' }[v.mode] ?? 'success');
      if (selected === 'success') return 42;
      if (selected === 'raw') throw rawFailure('Query');
      if (selected === 'parser') throw new ProtocolError('Query parser failure.');
      if (selected === 'timeout') throw Object.assign(new Error('Query timeout failure.'), { name: 'TimeoutException' });
      if (selected === 'range') throw new RangeError("Query range failure. (Parameter 'payload')");
      if (selected === 'typedTransient' || selected === 'typedDenied') throw injection;
      throw client.createException('Query', selected === 'denied' ? S7Consts.errCliAccessDenied : S7Consts.errTCPConnectionReset);
    };
    let failure = null, result = null;
    const invoke = () => client.executeOperationAsync('Query', v.allowReconnect, action, 654.125);
    try { result = await (v.scoped ? client.executeWithTimeoutAsync(987.125, invoke) : invoke()); }
    catch (error) { failure = error; }
    const actual = { calls, result, attempts: [...attempts], states: [...states], errors: [...errors], logs: [...logs],
      sessions: sessions.map(s => ({ ...s })), state: client.state, connected: client.isConnected,
      fault: fault(failure), retained: failure === injection };
    let cleanupFailure = null;
    try { await client.disconnectAsync(); } catch (error) { cleanupFailure = error; }
    actual.cleanup = { state: client.state, connected: client.isConnected, fault: fault(cleanupFailure),
      states: states.slice(actual.states.length), errors: errors.slice(actual.errors.length), logs: logs.slice(actual.logs.length),
      sessions: sessions.map(s => ({ ...s })) };
    try {
      assert.deepEqual(actual,
        Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'mode', 'allowReconnect', 'autoReconnect', 'initialState', 'scoped'].includes(key))),
        `${v.mode}:${v.allowReconnect}:${v.autoReconnect}:${v.initialState}:${v.scoped}`);
    } finally { running = false; await client.disposeAsync(); }
  }
});
