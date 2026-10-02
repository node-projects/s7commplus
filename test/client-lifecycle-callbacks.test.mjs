import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusConnectionException,
  S7CommPlusCpuInfo, S7CommPlusCommunicationErrorEventArgs } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_CLIENT_LIFECYCLE_CALLBACK_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null,
  operation: error.operation ?? null, code: error.errorCode ?? null, transient: error.isTransient ?? null, cause: error.cause?.message ?? null };

test('Client lifecycle callbacks preserve C# typed catches, logs, exception identity and partial state', async () => {
  const cases = vectors.filter(v => v.kind === 'clientLifecycleCallback'); assert.equal(cases.length, 144);
  for (const v of cases) {
    const logs = [], states = [], errors = []; let callback = null;
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', port: 1102 });
    options.logger = { log(level, message, error) { logs.push({ level, message, error: error?.message ?? null }); callback?.(message); } };
    const client = new S7CommPlusClient(options); let connects = 0, disconnects = 0, reads = 0, hits = 0;
    client.protocolSession.lastErrorDetail = 'lifecycle detail';
    client.protocolSession.connect = async (_config, _options, _signal, beforeAttempt) => {
      beforeAttempt?.(); connects++;
      const wire = client.protocolSession.createTransport({ address: 'plc', port: 1102, localTsap: 0x600,
        remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
      Object.defineProperty(wire, 'isConnected', { value: true });
    };
    client.protocolSession.tryDisconnect = async () => { disconnects++; return v.target === 'log:PLC disconnect' || v.target === 'error' ? S7Consts.errCliInvalidParams : 0; };
    client.protocolSession.getCpuInfo = async () => { reads++; return {
      result: v.action === 'retry' && reads === 1 ? S7Consts.errCliJobTimeout : 0,
      cpuInfo: Object.assign(new S7CommPlusCpuInfo(), { plcName: 'CPU' }),
    }; };
    if (['retry', 'disconnect', 'dispose'].includes(v.action)) await client.connectAsync(); logs.length = 0;
    const injection = v.exception === 'raw' ? Object.assign(new Error('Callback failure.'), { name: 'InvalidOperationException' })
      : new S7CommPlusConnectionException('Callback', 'retained', S7Consts.errCliAccessDenied, v.exception === 'transient', 'Callback failure.');
    const invoke = target => { if (target === v.target && ++hits === v.occurrence) throw injection; };
    callback = message => { if (v.target.startsWith('log:') && message.startsWith(v.target.slice(4))) invoke(v.target); };
    client.on('connectionStateChanged', args => { states.push(args.newState); invoke(`state:${args.newState}`); });
    client.on('communicationError', args => {
      errors.push({ code: args.exception.errorCode, operation: args.exception.operation, retained: args.exception === injection }); invoke('error');
    });
    let error = null;
    try {
      if (v.action === 'connect') await client.connectAsync();
      else if (v.action === 'disconnect') await client.disconnectAsync();
      else if (v.action === 'dispose') await client.disposeAsync();
      else await client.getCpuInfoAsync();
    } catch (caught) { error = caught; }
    assert.deepEqual({ hits, states, errors, logs, reads, connects, disconnects, fault: fault(error),
      retainedInjection: error === injection, state: client.state, connected: client.isConnected, disposed: client.disposed },
      Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'action', 'target', 'exception', 'occurrence'].includes(key))), `${v.action}:${v.target}:${v.exception}:${v.occurrence}`);
    callback = null; client.removeAllListeners(); await client.disposeAsync();
  }
});

test('Communication error event arguments retain the exact C# null parameter', () => {
  const [v] = vectors.filter(v => v.kind === 'clientCommunicationArgsGuard'); assert.ok(v);
  let error; try { new S7CommPlusCommunicationErrorEventArgs(null); } catch (caught) { error = caught; }
  assert.deepEqual(fault(error), v.fault);
});
