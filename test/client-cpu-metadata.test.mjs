import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusCpuInfo, S7CommPlusCpuState,
  S7CommPlusCpuOperatingState, S7CommPlusCpuCycleTime, S7CommPlusCpuMemoryUsage, S7CommPlusCpuMemoryArea,
  S7CommPlusCpuCultureInfo, S7CommPlusCommunicationResourceSnapshot, S7CommPlusCommunicationResources,
  S7CommPlusConnectionState, S7Consts } from '../dist/index.js';

test('all public CPU/resource reads retain C# result ownership, failures, retries, deadlines and cancellation', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientCpuMetadata');
  assert.equal(cases.length, 196);
  for (const v of cases) {
    const label = `${v.operation}/${v.mode}/${v.autoReconnect}/${v.scoped}`;
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', port: 1102, autoReconnect: v.autoReconnect,
      requestTimeout: 321, browseTimeout: 654 });
    const client = new S7CommPlusClient(options), session = client.protocolSession;
    let connects = 0, disconnects = 0;
    session.connect = async (_transport, _options, _signal, beforeAttempt) => {
      beforeAttempt?.(); connects++;
      const wire = session.createTransport({ address: 'plc', port: 1102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
    };
    session.tryDisconnect = async () => { disconnects++; return 0; };
    const cpuInfo = Object.assign(new S7CommPlusCpuInfo(), { plcName: 'CPU Grüße' });
    const cpuState = new S7CommPlusCpuState(8, S7CommPlusCpuOperatingState.Run, 2, 'Run');
    const cycleTime = new S7CommPlusCpuCycleTime(null, 100, 1, 2.5, 3);
    const memoryUsage = new S7CommPlusCpuMemoryUsage([new S7CommPlusCpuMemoryArea('load', 'Load memory', 1000n, 250n)]);
    const cultureInfo = new S7CommPlusCpuCultureInfo([1031, 1033]), capabilities = Buffer.from([1, 2, 3]);
    const resources = Object.assign(new S7CommPlusCommunicationResourceSnapshot(), {
      tagsPerReadRequestMax: 0, tagsPerWriteRequestMax: -3, plcSubscriptionsMax: 7 });
    const values = { GetCpuInfo: cpuInfo, GetCpuState: cpuState, GetCpuCycleTime: cycleTime, GetCpuMemoryUsage: memoryUsage,
      GetCpuCultureInfo: cultureInfo, GetOnlineCapabilities: capabilities, GetCommunicationResources: resources };
    const fields = { GetCpuInfo: 'cpuInfo', GetCpuState: 'cpuState', GetCpuCycleTime: 'cycleTime', GetCpuMemoryUsage: 'memoryUsage',
      GetCpuCultureInfo: 'cultureInfo', GetOnlineCapabilities: 'capabilities', GetCommunicationResources: 'resources' };
    const supplied = v.mode === 'null' ? null : values[v.operation], method = v.operation[0].toLowerCase() + v.operation.slice(1);
    let attempts = 0;
    const timeouts = [], states = [], communicationErrors = [];
    session[method] = async () => {
      attempts++; timeouts.push(session.requestTimeoutMilliseconds); session.lastErrorDetail = 'CPU metadata detail';
      if (v.mode === 'throws') throw new Error('metadata failure');
      const result = v.mode === 'invalid' ? S7Consts.errCliAccessDenied
        : v.mode === 'transientAlways' || v.mode === 'transient' && attempts === 1 ? S7Consts.errTCPConnectionReset : 0;
      return { result, [fields[v.operation]]: supplied };
    };
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => communicationErrors.push(args.exception.errorCode));
    const cancel = new AbortController(); if (v.mode === 'canceled') cancel.abort();
    let output = null, failure, canceled = false;
    const invoke = () => client[method + 'Async'](cancel.signal);
    try { output = await (v.scoped ? client.executeWithTimeoutAsync(987, invoke) : invoke()); }
    catch (error) { if (error.name === 'AbortError') canceled = true; else failure = error; }
    function summary(value) {
      if (value instanceof S7CommPlusCpuInfo) return value.plcName;
      if (value instanceof S7CommPlusCpuState) return String(value.rawOperatingState);
      if (value instanceof S7CommPlusCpuCycleTime) return String(value.currentMilliseconds);
      if (value instanceof S7CommPlusCpuMemoryUsage) return String(value.areas[0].usedBytes);
      if (value instanceof S7CommPlusCpuCultureInfo) return value.languageIds.join(',');
      if (Buffer.isBuffer(value)) return value.toString('hex');
      if (value instanceof S7CommPlusCommunicationResources)
        return `${value.tagsPerReadRequestMax},${value.tagsPerWriteRequestMax},${value.plcSubscriptionsMax}`;
      return null;
    }
    const initialSummary = summary(output), sameReference = output === supplied;
    cpuInfo.plcName = 'mutated'; capabilities[0] = 255;
    resources.tagsPerReadRequestMax = resources.tagsPerWriteRequestMax = resources.plcSubscriptionsMax = 99;
    const actual = { attempts, timeouts, connects, disconnects, restoredTimeout: connects === 0 ? null : session.requestTimeoutMilliseconds,
      summary: initialSummary, afterMutation: summary(output), sameReference,
      readLimit: client.tagsPerReadRequestMax, writeLimit: client.tagsPerWriteRequestMax,
      states: [...states], communicationErrors: [...communicationErrors], state: S7CommPlusConnectionState[client.state], canceled,
      errorType: failure?.name ?? null, code: failure?.errorCode ?? null, errorOperation: failure?.operation ?? null,
      endpoint: failure?.endpoint ?? null, transient: failure?.isTransient ?? null, message: failure?.message ?? null,
      causeMessage: failure?.cause?.message ?? null };
    try { assert.deepEqual(actual, Object.fromEntries(Object.entries(v).filter(([key]) =>
      !['kind', 'operation', 'mode', 'autoReconnect', 'scoped'].includes(key))), label); }
    finally { await client.disposeAsync(); }
  }
});
