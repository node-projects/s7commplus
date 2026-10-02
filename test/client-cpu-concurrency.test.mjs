import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import * as d from '../dist/index.js';
const vectors = JSON.parse(readFileSync(process.env.S7_CPU_CONCURRENCY_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
function deferred() { let resolve; const promise = new Promise(r => { resolve = r; }); return { promise, resolve }; }
function fault(error) {
  if (!error || error.name === 'AbortError') return null;
  return { type: error.name, message: error.message, operation: error.operation ?? null, code: error.errorCode ?? null,
    transient: error.isTransient ?? null, timeoutCause: error.cause?.name === 'TimeoutException',
    cancellationCause: error.cause?.name === 'AbortError',
    causeMessage: error.cause?.name === 'AbortError' ? null : error.cause?.message ?? null };
}
function summary(value) {
  if (value instanceof d.S7CommPlusCpuInfo) return value.plcName;
  if (value instanceof d.S7CommPlusCpuState) return String(value.rawOperatingState);
  if (value instanceof d.S7CommPlusCpuCycleTime) return String(value.currentMilliseconds);
  if (value instanceof d.S7CommPlusCpuMemoryUsage) return String(value.areas[0].usedBytes);
  if (value instanceof d.S7CommPlusCpuCultureInfo) return value.languageIds.join(',');
  if (Buffer.isBuffer(value)) return value.toString('hex');
  if (value instanceof d.S7CommPlusCommunicationResources) return value.tagsPerReadRequestMax + ',' + value.tagsPerWriteRequestMax;
  return value;
}
async function observe(promise) {
  try { return { summary: summary(await promise), error: null, canceled: false }; }
  catch (error) { return { summary: null, error: fault(error), canceled: error.name === 'AbortError' }; }
}
async function invoke(client, operation, signal) {
  const result = await client[operation[0].toLowerCase() + operation.slice(1) + 'Async'](signal);
  return operation === 'StartCpu' || operation === 'StopCpu' ? 'ack' : result;
}
function fixture(v, requestTimeout) {
  const options = Object.assign(new d.S7CommPlusClientOptions(), { address: 'plc', port: 1102,
    securityMode: d.S7CommPlusSecurityMode.Tls, writeEnabled: true, autoReconnect: v.autoReconnect, requestTimeout });
  const client = new d.S7CommPlusClient(options), session = client.protocolSession, started = deferred(), release = deferred();
  const calls = [], states = [], errors = [], sessions = [], bodies = [];
  let active = 0, maxActive = 0, count = 0, current;
  // Observe the real API action promise, including returned-error conversion and
  // resource-limit mutation, just as the C# oracle awaits its actual Task.Run body.
  for (const method of ['executeReadOperationAsync', 'executeWriteOperationAsync']) {
    const original = client[method].bind(client);
    client[method] = (operation, action, ...args) => original(operation, () => {
      const body = action(); bodies.push(body); return body;
    }, ...args);
  }
  session.connect = async (_transport, _options, _signal, beforeAttempt) => {
    current = { id: sessions.length + 1, connects: 1, disconnects: 0, writes: [] }; sessions.push(current);
    session.setRequestTimeout(options.requestTimeoutMilliseconds);
    session.lastErrorDetail = 'session ' + current.id + ' detail';
    beforeAttempt?.();
    const wire = session.createTransport({ address: 'plc', port: 1102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    Object.defineProperty(wire, 'isConnected', { value: true });
    session.setSessionIds(100 * current.id, 100 * current.id + 1);
    session.setRequestTimeout(options.requestTimeoutMilliseconds);
    session.lastErrorDetail = 'session ' + current.id + ' detail';
  };
  session.tryDisconnect = async () => { current.disconnects++; return 0; };
  async function attempt(operation) {
    const owner = current, index = ++count; active++; maxActive = Math.max(maxActive, active);
    calls.push({ stage: 'enter', index, session: owner.id, operation, timeout: session.requestTimeoutMilliseconds });
    try {
      if (index === 1) { started.resolve(); await release.promise; }
      calls.push({ stage: 'exit', index, session: owner.id, operation, timeout: session.requestTimeoutMilliseconds });
      let result = 0;
      if (index === 1 && (v.mode === 'firstDenied' || v.outcome === 'denied')) result = d.S7Consts.errCliAccessDenied;
      if (index === 1 && v.mode === 'firstTransient') result = d.S7Consts.errTCPConnectionReset;
      if (index === 1 && v.outcome === 'raw') throw Object.assign(new Error('late CPU failure'), { name: 'InvalidOperationException' });
      return { result, id: owner.id };
    } finally { active--; }
  }
  const factories = {
    GetCpuInfo: id => Object.assign(new d.S7CommPlusCpuInfo(), { plcName: 'CPU' + id }),
    GetCpuState: id => new d.S7CommPlusCpuState(id, d.S7CommPlusCpuOperatingState.Stop, null, null),
    GetCpuCycleTime: id => new d.S7CommPlusCpuCycleTime(null, null, 1, id + 0.5, 3),
    GetCpuMemoryUsage: id => new d.S7CommPlusCpuMemoryUsage([new d.S7CommPlusCpuMemoryArea('load', 'Load', 1000n, 100n * BigInt(id))]),
    GetCpuCultureInfo: id => new d.S7CommPlusCpuCultureInfo([id === 1 ? 1031 : 1033]),
    GetOnlineCapabilities: id => Buffer.from([id, 2]),
    GetCommunicationResources: id => Object.assign(new d.S7CommPlusCommunicationResourceSnapshot(), { tagsPerReadRequestMax: 10 + id, tagsPerWriteRequestMax: 20 + id }),
  };
  const fields = { GetCpuInfo: 'cpuInfo', GetCpuState: 'cpuState', GetCpuCycleTime: 'cycleTime', GetCpuMemoryUsage: 'memoryUsage',
    GetCpuCultureInfo: 'cultureInfo', GetOnlineCapabilities: 'capabilities', GetCommunicationResources: 'resources' };
  for (const [operation, create] of Object.entries(factories)) session[operation[0].toLowerCase() + operation.slice(1)] = async () => {
    const { result, id } = await attempt(operation); return { result, [fields[operation]]: create(id) };
  };
  session.setCpuOperatingState = async request => {
    current.writes.push(request); return (await attempt(request === 3 ? 'StartCpu' : 'StopCpu')).result;
  };
  client.on('connectionStateChanged', args => states.push({ state: d.S7CommPlusConnectionState[args.newState], fault: fault(args.exception) }));
  client.on('communicationError', args => errors.push(fault(args.exception)));
  function snapshot() {
    return { state: d.S7CommPlusConnectionState[client.state], connected: client.isConnected,
      limits: [client.tagsPerReadRequestMax, client.tagsPerWriteRequestMax],
      sessions: sessions.map(item => ({ connects: item.connects, disconnects: item.disconnects,
        timeout: session.requestTimeoutMilliseconds, writes: [...item.writes] })) };
  }
  return { client, started, release, calls, states, errors, bodies, snapshot, count: () => count, maxActive: () => maxActive };
}
test('all CPU APIs retain C# serialized gates, queued cancellation, per-caller deadlines and reconnect policy', async () => {
  const cases = vectors.filter(v => v.kind === 'clientCpuQueued'); assert.equal(cases.length, 216);
  for (const v of cases) {
    const f = fixture(v, 321.125), cancellation = new AbortController(), client = f.client;
    const label = [v.operation, v.mode, v.autoReconnect, v.scoped].join('/');
    try {
      await client.connectAsync();
      const first = observe(client.executeWithTimeoutAsync(5000.125, token => invoke(client, v.operation, token)));
      await f.started.promise;
      const secondCall = v.mode === 'disconnectQueued' ? client.disconnectAsync().then(() => 'disconnected')
        : v.scoped || v.mode === 'queuedDeadline' ? client.executeWithTimeoutAsync(v.secondTimeout,
          token => invoke(client, v.nextOperation, token), cancellation.signal)
        : invoke(client, v.nextOperation, cancellation.signal);
      const second = observe(secondCall); let settled = false; secondCall.then(() => { settled = true; }, () => { settled = true; });
      let pendingBeforeRelease;
      if (v.mode === 'queuedCancel') { cancellation.abort(); await second; pendingBeforeRelease = false; }
      else { if (v.mode === 'queuedDeadline') await delay(75); pendingBeforeRelease = !settled; }
      const callsBeforeRelease = f.count();
      f.release.resolve(); const firstOutcome = await first, secondOutcome = await second;
      assert.deepEqual({ pendingBeforeRelease, callsBeforeRelease, first: firstOutcome, second: secondOutcome,
        maxActive: f.maxActive(), calls: f.calls, states: f.states, errors: f.errors, final: f.snapshot() },
        { pendingBeforeRelease: v.pendingBeforeRelease, callsBeforeRelease: v.callsBeforeRelease, first: v.first, second: v.second,
          maxActive: v.maxActive, calls: v.calls, states: v.states, errors: v.errors, final: v.final }, label);
    } finally { f.release.resolve(); await Promise.allSettled(f.bodies); await client.disposeAsync(); }
  }
});
test('all CPU APIs retain C# late result/fault isolation, timeout restoration and resource publication across reconnect', async () => {
  const cases = vectors.filter(v => v.kind === 'clientCpuLate'); assert.equal(cases.length, 216);
  for (const v of cases) {
    const f = fixture(v, v.expiry === 'timeout' ? 100 : 5000), cancellation = new AbortController(), client = f.client;
    const label = [v.operation, v.expiry, v.outcome, v.autoReconnect, v.scoped].join('/');
    try {
      await client.connectAsync();
      const call = observe(v.scoped ? client.executeWithTimeoutAsync(v.timeout, token => invoke(client, v.operation, token), cancellation.signal)
        : invoke(client, v.operation, cancellation.signal));
      await f.started.promise; if (v.expiry === 'cancel') cancellation.abort();
      const result = await call, beforeReplacement = f.snapshot();
      await client.connectAsync(); const beforeLate = f.snapshot();
      f.release.resolve(); let lateError = null;
      try { await f.bodies[0]; } catch (error) { lateError = fault(error); }
      assert.deepEqual({ result, beforeReplacement, beforeLate, afterLate: f.snapshot(), lateError, maxActive: f.maxActive(),
        calls: f.calls, states: f.states, errors: f.errors },
        { result: v.result, beforeReplacement: v.beforeReplacement, beforeLate: v.beforeLate, afterLate: v.afterLate,
          lateError: v.lateError, maxActive: v.maxActive, calls: v.calls, states: v.states, errors: v.errors }, label);
    } finally { f.release.resolve(); await Promise.allSettled(f.bodies); await client.disposeAsync(); }
  }
});

