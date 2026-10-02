import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, ItemAddress, ValueDInt,
  S7CommPlusConnectionState, S7CommPlusConnectionException, ProtocolError } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

function fixture(autoReconnect, overrides = {}) {
  const options = new S7CommPlusClientOptions(); options.address = 'plc'; options.writeEnabled = true; options.autoReconnect = autoReconnect;
  Object.assign(options, overrides);
  const client = new S7CommPlusClient(options); let connects = 0, disconnects = 0;
  client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
    beforeAttempt?.(); connects++;
    const wire = client.protocolSession.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    Object.defineProperty(wire, 'isConnected', { value: true });
  };
  client.protocolSession.tryDisconnect = async () => { disconnects++; return 0; };
  return { client, counts: () => ({ connects, disconnects }) };
}

test('unexpected operation failures match C# exception wrapping, retry counts, state transitions and communication events', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'clientOperationFailure'); assert.equal(cases.length, 8);
  for (const vector of cases) {
    const { client, counts } = fixture(vector.autoReconnect), states = [], communicationErrors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => communicationErrors.push(args.exception.errorCode));
    let calls = 0, failure;
    const attempt = () => { if (++calls <= vector.failureCount) throw new Error('oracle failure'); };
    client.protocolSession.readValues = async () => { attempt(); return { result: 0, values: [new ValueDInt(42)], errors: [0n] }; };
    client.protocolSession.writeValues = async () => { attempt(); return { result: 0, errors: [0n] }; };
    const address = new ItemAddress('8A0E0001.1');
    try {
      if (vector.write) await client.writeAsync([address], [new ValueDInt(42)]);
      else await client.readAsync([address]);
    } catch (error) { failure = error; }
    assert.equal(calls, vector.calls); assert.deepEqual(counts(), { connects: vector.connects, disconnects: vector.disconnects });
    assert.deepEqual(states, vector.states); assert.deepEqual(communicationErrors, vector.communicationErrors);
    assert.equal(S7CommPlusConnectionState[client.state], vector.state);
    assert.equal(failure?.name ?? null, vector.errorType); assert.equal(failure?.errorCode ?? null, vector.errorCode);
    assert.equal(failure?.operation ?? null, vector.operation); assert.equal(failure?.isTransient ?? null, vector.transient);
    assert.equal(failure?.cause?.message ?? null, vector.causeMessage);
    assert.equal(failure?.message ?? null, vector.message); assert.equal(failure?.endpoint ?? null, vector.endpoint);
    await client.disposeAsync();
  }
});

test('typed faults retain identity; thrown decoders follow the C# generic wrapper and invalid-PDU statuses remain nontransient', async () => {
  const { client } = fixture(true), address = new ItemAddress('8A0E0001.1'); let calls = 0;
  const typed = new S7CommPlusConnectionException('Read', 'plc', S7Consts.errCliAccessDenied, false, 'denied');
  client.protocolSession.readValues = async () => { calls++; throw typed; };
  await assert.rejects(client.readAsync([address]), error => error === typed); assert.equal(calls, 1);
  client.protocolSession.readValues = async () => { calls++; throw new ProtocolError('malformed response'); };
  await assert.rejects(client.readAsync([address]), error => error.errorCode === S7Consts.errCliFunctionRefused
    && error.isTransient && error.cause instanceof ProtocolError);
  assert.equal(calls, 3);
  client.protocolSession.readValues = async () => { calls++; return { result: S7Consts.errIsoInvalidPDU, values: [], errors: [] }; };
  await assert.rejects(client.readAsync([address]), error => error.errorCode === S7Consts.errIsoInvalidPDU && !error.isTransient);
  assert.equal(calls, 4); await client.disposeAsync();
});

test('explicit C# retry policy is independent of the operation name', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'clientExplicitRetryPolicy');
  assert.equal(cases.length, 4);
  for (const vector of cases) {
    const { client, counts } = fixture(true), states = [], communicationErrors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => communicationErrors.push(args.exception.errorCode));
    let calls = 0, result = null, failure;
    const action = async () => { if (++calls === 1) throw new Error('oracle failure'); return 42; };
    try {
      result = vector.allowReconnect
        ? await client.executeReadOperationAsync(vector.operationName, action)
        : await client.run(vector.operationName, action);
    } catch (error) { failure = error; }
    assert.equal(calls, vector.calls); assert.equal(result, vector.result);
    assert.deepEqual(counts(), { connects: vector.connects, disconnects: vector.disconnects });
    assert.deepEqual(states, vector.states); assert.deepEqual(communicationErrors, vector.communicationErrors);
    assert.equal(S7CommPlusConnectionState[client.state], vector.state);
    assert.equal(failure?.name ?? null, vector.errorType); assert.equal(failure?.errorCode ?? null, vector.errorCode);
    await client.disposeAsync();
  }
});

test('symbol catalog failures preserve C# endpoint, detail, deadlines and retry lifecycle', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind === 'symbolCatalogFailure'); assert.equal(cases.length, 16);
  for (const vector of cases) {
    const { client, counts } = fixture(vector.autoReconnect, { port: 1102, requestTimeout: 321, browseTimeout: 654 });
    const timeouts = [], states = [], communicationErrors = [];
    client.on('connectionStateChanged', args => states.push(S7CommPlusConnectionState[args.newState]));
    client.on('communicationError', args => communicationErrors.push(args.exception.errorCode));
    client.protocolSession.browseVariables = async () => {
      timeouts.push(client.protocolSession.requestTimeoutMilliseconds);
      client.protocolSession.lastErrorDetail = 'PLC catalog unavailable';
      return { result: vector.code, varInfoList: [] };
    };
    const invoke = () => vector.catalog ? client.createTagAccessorCatalogAsync(['Missing'], 'hash') : client.getTagsBySymbolsAsync(['Missing']);
    let failure;
    try { await (vector.scoped ? client.executeWithTimeoutAsync(987, invoke) : invoke()); } catch (error) { failure = error; }
    assert.deepEqual(timeouts, vector.timeouts);
    assert.equal(client.protocolSession.requestTimeoutMilliseconds, vector.restoredTimeout);
    assert.deepEqual(counts(), { connects: vector.connects, disconnects: vector.disconnects });
    assert.deepEqual(states, vector.states); assert.deepEqual(communicationErrors, vector.communicationErrors);
    assert.equal(S7CommPlusConnectionState[client.state], vector.state);
    assert.equal(failure?.name ?? null, vector.errorType); assert.equal(failure?.errorCode ?? null, vector.errorCode);
    assert.equal(failure?.operation ?? null, vector.operation); assert.equal(failure?.endpoint ?? null, vector.endpoint);
    assert.equal(failure?.isTransient ?? null, vector.transient); assert.equal(failure?.message ?? null, vector.message);
    await client.disposeAsync();
  }
});
