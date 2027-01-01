import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { ItemAddress, Reader, Writer, GetMultiVariablesRequest, SetMultiVariablesRequest, SetMultiVariablesResponse, ValueBlob, ValueDInt, ValueInt, Opcode } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'));

test('protected V2 requests promote to V3 and oversized sends return the actual C# error code', async () => {
  const cases = vectors.filter(vector => vector.kind === 'legacyOversizedSend'); assert.equal(cases.length, 6);
  for (const vector of cases) for (const waiting of [false, true]) {
    const session = new NativeProtocolSession({ readTimeout: 100, legacyDigestActive: true, disconnect() {} });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 100 });
    wire.tpduSize = vector.tpduSize; wire.setLegacySessionKey(Buffer.alloc(24));
    const send = wire.send.bind(wire);
    wire.send = (payload, protocolVersion, reportFailure) => {
      assert.equal(protocolVersion, 3); assert.equal(payload.length, vector.size);
      return send(payload, protocolVersion, reportFailure);
    };
    const request = new SetMultiVariablesRequest(2);
    request.serialize = writer => { writer.bytes(Buffer.alloc(vector.size)); return vector.size; };
    try {
      const result = waiting ? await session.sendFunctionAndWait(request) : await session.sendFunction(request);
      assert.equal(result, vector.result); assert.equal(session.lastError, vector.lastError);
      assert.equal(request.protocolVersion, 3); assert.equal(session.hasExpectedResponse, false);
      if (vector.result === S7Consts.errS7CommPlusLegacyRequestTooLarge) assert.match(session.lastErrorDetail, /single-frame payload limit/);
    } finally { session.closeTransport(); }
  }
});

test('response checks match actual C# null, sequence, integrity mismatch and UInt32 overflow policies', () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  const cases = vectors.filter(vector => vector.kind === 'responseValidation'); assert.equal(cases.length, 36);
  for (const vector of cases) {
    const request = { sequenceNumber: vector.sequence, integrityId: vector.integrity };
    const response = vector.mode === 'null' ? null : { sequenceNumber: vector.responseSequence, integrityId: vector.responseIntegrity };
    assert.equal(session.checkResponse(request, response), vector.result, JSON.stringify(vector));
  }
});

test('native reads and writes accept mismatched response integrity while preserving decoded results', async () => {
  for (const writing of [false, true]) {
    const { session } = fixture(request => {
      const body = new Writer();
      if (!writing) { body.vlq(1); new ValueInt(42).serialize(body); body.u8(0); }
      return response(request, body.u8(0).vlq((request.sequenceNumber + request.integrityId + 1) >>> 0));
    });
    const addresses = [ItemAddress.datablock(1, 2)];
    const output = writing ? await session.writeValues(addresses, [new ValueInt(7)]) : await session.readValues(addresses);
    assert.equal(output.result, 0); assert.deepEqual(output.errors, [0n]);
    if (!writing) assert.equal(output.values[0].getValue(), 42);
  }
});
function bytes(request) { const writer = new Writer(); request.serialize(writer); return writer.build().toString('hex'); }

test('write batches match C# item limits, conservative VLQ sizes, frame limits and oversized first items', () => {
  const cases = vectors.filter(vector => vector.kind === 'writeRequestBatch'); assert.equal(cases.length, 72);
  for (const vector of cases) {
    const addresses = vector.addresses.map(text => new ItemAddress(text));
    const values = addresses.map((_, index) => new ValueBlob(0, Buffer.from(Array.from({ length: vector.size }, (_, n) => (n + index) & 255))));
    const request = NativeProtocolSession.createWriteRequestBatch(addresses, values, vector.startIndex, vector.maxItems, vector.payloadLimit);
    assert.equal(request.valueList.length, vector.itemCount); assert.equal(request.addressListVar.length, vector.itemCount);
    assert.equal(NativeProtocolSession.getSerializedRequestLengthForBatching(request), vector.serializedLength);
    assert.equal(bytes(request), vector.hex);
    assert.equal(request.sessionId, vector.sessionId); assert.equal(request.sequenceNumber, vector.sequence); assert.equal(request.integrityId, vector.integrity);
    assert.equal(NativeProtocolSession.exceedsSingleFramePayload(request, vector.serializedLength), false);
    assert.equal(NativeProtocolSession.exceedsSingleFramePayload(request, vector.serializedLength - 1), true);
  }
});

test('read batch measurement matches C# and restores identifiers even when serialization throws', () => {
  const cases = vectors.filter(vector => vector.kind === 'readRequestBatchLength'); assert.equal(cases.length, 12);
  for (const vector of cases) {
    const request = new GetMultiVariablesRequest(2); request.addressList = vector.addresses.map(text => new ItemAddress(text));
    request.sessionId = vector.sessionId; request.sequenceNumber = vector.sequence; request.integrityId = vector.integrity; request.withIntegrityId = vector.withIntegrity;
    assert.equal(NativeProtocolSession.getSerializedRequestLengthForBatching(request), vector.serializedLength);
    assert.equal(bytes(request), vector.hex); assert.equal(request.sessionId, vector.sessionId);
    assert.equal(request.sequenceNumber, vector.sequence); assert.equal(request.integrityId, vector.integrity);
  }
  const failure = new Error('serialization failed');
  const request = { sessionId: 42, sequenceNumber: 17, integrityId: 128, serialize() { throw failure; } };
  assert.throws(() => NativeProtocolSession.getSerializedRequestLengthForBatching(request), error => error === failure);
  assert.deepEqual([request.sessionId, request.sequenceNumber, request.integrityId], [42, 17, 128]);
});

test('logical read batches match C# across TPDU and 16-bit payload boundaries', () => {
  const cases = vectors.filter(vector => vector.kind === 'logicalReadBatch');
  assert.equal(cases.length, 6);
  for (const vector of cases) {
    const addresses = new Array(vector.count).fill(new ItemAddress(vector.address));
    const request = NativeProtocolSession.createReadRequestBatch(addresses, 0, vector.count, vector.plaintext);
    assert.equal(request.addressList.length, vector.itemCount);
    assert.equal(request.withIntegrityId, !vector.plaintext);
    assert.equal(request.omitSymbolCrc, vector.plaintext);
    assert.equal(NativeProtocolSession.getSerializedRequestLengthForBatching(request), vector.serializedLength);
  }
});

function response(request, body, returnValue = 0n) {
  return new Reader(new Writer().u8(request.protocolVersion).u8(Opcode.Response).u16(0).u16(request.functionCode).u16(0)
    .u16(request.sequenceNumber).u8(0x34).vlq(returnValue, 64).bytes(body.build()).build());
}
function fixture(handle) {
  const calls = []; let session;
  session = new NativeProtocolSession({ sessionId: 42, readTimeout: 100, disconnect() {}, async exchange(request) {
    session.prepareRequest(request); calls.push(request); return handle(request, calls.length);
  } });
  return { session, calls };
}

test('native reads use negotiated item limits and preserve partial item errors and unreturned slots', async () => {
  const addresses = Array.from({ length: 5 }, (_, i) => new ItemAddress(`8A0E${(i + 1).toString(16).padStart(4, '0')}.1.7F.80.FFFFFFFF`));
  const { session, calls } = fixture((request, call) => {
    const body = new Writer();
    if (call !== 2) { body.vlq(1); new ValueDInt(call).serialize(body); }
    body.u8(0);
    if (request.addressList.length > 1) body.vlq(2).vlq(0x1234);
    body.u8(0).vlq(request.sequenceNumber + request.integrityId);
    return response(request, body, 1n);
  });
  session.getSingleFramePayloadLimit = () => 1;
  session.communicationResources.tagsPerReadRequestMax = 2;
  const result = await session.readValues(addresses);
  assert.equal(result.result, 0); assert.deepEqual(calls.map(request => request.addressList.length), [2, 2, 1]);
  assert.deepEqual(result.values.map(value => value?.getValue() ?? null), [1, null, null, null, 3]);
  assert.deepEqual(result.errors, [0n, 0x1234n, 0xffffffffffffffffn, 0x1234n, 0n]);
});

test('PLC write rejection without per-item details returns a function error and clears stale diagnostics', async () => {
  const { session } = fixture(request => response(request, new Writer().u8(0).vlq(request.sequenceNumber + request.integrityId), 0x8123n));
  const reply = await session.writeValues([ItemAddress.datablock(1, 2)], [new ValueDInt(7)]);
  assert.equal(reply.result, S7Consts.errCliFunctionRefused);
  assert.equal(session.lastErrorDetail, 'SetMultiVariables failed or returned invalid item errors (return value 0x0000000000008123).');
  await session.writeValues([], []);
  assert.equal(session.lastErrorDetail, '');
});

test('a bulk read refills on out-of-order completion and returns values in input order', async () => {
  const calls = [];
  const session = new NativeProtocolSession({
    sessionId: 42, readTimeout: 100, disconnect() {},
    exchange: request => new Promise(resolve => {
      const body = new Writer().vlq(1);
      new ValueDInt(100 + calls.length).serialize(body);
      const pdu = response(request, body.u8(0).u8(0).vlq(request.sequenceNumber + request.integrityId));
      calls.push(() => resolve(pdu));
    }),
  });
  session.readPipelineDepth = 2;
  session.communicationResources.tagsPerReadRequestMax = 1;
  const read = session.readValues([1, 2, 3].map(id => ItemAddress.datablock(1, id)));
  assert.equal(calls.length, 2);
  calls[1]();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.length, 3);
  calls[2](); calls[0]();
  const reply = await read;
  assert.equal(reply.result, 0);
  assert.deepEqual(reply.values.map(value => value.getValue()), [100, 101, 102]);
  assert.deepEqual(reply.errors, [0n, 0n, 0n]);
});

test('pipeline rejects wrong integrity and closes the transport before returning', async () => {
  let closed = false;
  const session = new NativeProtocolSession({
    sessionId: 42, readTimeout: 100, disconnect() { closed = true; },
    async exchange(request) { return response(request, new Writer().u8(0).u8(0).vlq(9999)); },
  });
  session.readPipelineDepth = 2;
  session.communicationResources.tagsPerReadRequestMax = 1;
  const reply = await session.readValues([1, 2].map(id => ItemAddress.datablock(1, id)));
  assert.equal(reply.result, S7Consts.errIsoInvalidPDU);
  assert.equal(closed, true);
});

test('native writes allow individually oversized blobs and retain global item positions across partial failures', async () => {
  const addresses = Array.from({ length: 3 }, (_, i) => new ItemAddress(`8A0E${(i + 1).toString(16).padStart(4, '0')}.1`));
  const values = addresses.map(() => new ValueBlob(0, Buffer.alloc(600)));
  const { session, calls } = fixture((request, call) => {
    const body = new Writer(); if (call === 2) body.vlq(1).vlq(0x1234);
    body.u8(0).vlq(request.sequenceNumber + request.integrityId); return response(request, body, call === 2 ? 19n : 0n);
  });
  session.getSingleFramePayloadLimit = () => 128;
  const result = await session.writeValues(addresses, values);
  assert.equal(result.result, 0); assert.deepEqual(result.errors, [0n, 0x1234n, 0n]);
  assert.deepEqual(calls.map(request => request.valueList.length), [1, 1, 1]);
});

test('batch failures retain C# initialized output slots and do not send subsequent requests', async () => {
  const addresses = [new ItemAddress('8A0E0001.1'), new ItemAddress('8A0E0002.1'), new ItemAddress('8A0E0003.1')];
  for (const writing of [false, true]) {
    const { session, calls } = fixture((request, call) => {
      if (call === 2) throw Object.assign(new Error('reset'), { code: 'ECONNRESET' });
      const body = new Writer();
      if (!writing) { body.vlq(1); new ValueDInt(42).serialize(body); body.u8(0); }
      return response(request, body.u8(0).vlq(request.sequenceNumber + request.integrityId));
    });
    session.communicationResources.tagsPerReadRequestMax = session.communicationResources.tagsPerWriteRequestMax = 1;
    const result = writing ? await session.writeValues(addresses, addresses.map(() => new ValueInt(42))) : await session.readValues(addresses);
    assert.equal(result.result, S7Consts.errTCPConnectionReset); assert.equal(calls.length, 2);
    assert.deepEqual(result.errors, writing ? [0n, 0n, 0n] : [0n, 0xffffffffffffffffn, 0xffffffffffffffffn]);
    if (!writing) assert.deepEqual(result.values.map(value => value?.getValue() ?? null), [42, null, null]);
  }
});

test('resource refresh is session-owned, retains missing/wrongly typed limits and uses new limits for free reads', async () => {
  const { session, calls } = fixture(request => {
    const body = new Writer();
    request.addressList.forEach((address, index) => {
      body.vlq(index + 1);
      const id = address.copyLocalIds()[0]; new ValueDInt(id === 1000 || id === 1001 ? 1 : id + 10).serialize(body);
    });
    return response(request, body.u8(0).u8(0).vlq(request.sequenceNumber + request.integrityId));
  });
  // This exchange fixture represents an established transport, as well as a session ID.
  Object.defineProperty(session, 'isConnected', { value: true });
  const { result, resources } = await session.getCommunicationResources(); assert.equal(result, 0);
  assert.equal(resources, session.communicationResources); assert.equal(resources.tagsPerReadRequestMax, 1);
  assert.deepEqual(calls.map(request => request.addressList.length), [5, 1, 1, 1]);
  assert.equal(resources.plcSubscriptionsFree, 10); assert.equal(resources.plcAttributesFree, 11); assert.equal(resources.subscriptionMemoryFree, 12);
  resources.applyMax([new ValueInt(9), null, new ValueDInt(99)], [0n, 0n, 1n]);
  assert.equal(resources.tagsPerReadRequestMax, 1); assert.equal(resources.plcSubscriptionsMax, 10);
  session.resetCommunicationResources(); assert.notEqual(resources, session.communicationResources);
  assert.equal(session.communicationResources.tagsPerReadRequestMax, 20);
});

test('batch validation and empty operations require no transport and frame limit includes legacy digest overhead', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100 }); session.lastError = S7Consts.errTCPNotConnected;
  assert.deepEqual(await session.readValues([]), { result: 0, values: [], errors: [] });
  assert.deepEqual(await session.writeValues([], []), { result: 0, errors: [] });
  assert.equal((await session.writeValues([new ItemAddress()], [])).result, S7Consts.errCliInvalidParams);
  assert.equal((await session.getCommunicationResources()).result, S7Consts.errTCPNotConnected);
  assert.equal(session.getSingleFramePayloadLimit(2), 987);
  const legacy = new NativeProtocolSession({ readTimeout: 100, legacyDigestActive: true });
  assert.equal(legacy.getSingleFramePayloadLimit(1), 987); assert.equal(legacy.getSingleFramePayloadLimit(2), 987); assert.equal(legacy.getSingleFramePayloadLimit(3), 954);
  const wire = legacy.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 100 });
  wire.tpduSize = 128; assert.equal(legacy.getSingleFramePayloadLimit(3), 58); legacy.closeTransport();
});

test('single-frame payload limits match C# negotiated TPDU and protocol-specific digest calculations', () => {
  const cases = vectors.filter(vector => vector.kind === 'singleFramePayloadLimit'); assert.equal(cases.length, 24);
  for (const vector of cases) {
    const session = new NativeProtocolSession({ readTimeout: 100, legacyDigestActive: vector.legacy });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 100 });
    wire.tpduSize = vector.tpduSize; assert.equal(session.getSingleFramePayloadLimit(vector.version), vector.limit); session.closeTransport();
  }
});

test('captured OMS partial replies apply only refused items to the current chunk', () => {
  // S7CommPlusDriver WriteReplyFixtureTests, originally s7commplus-python #194.
  const partial = '908b90808083ca8013', invalid = 'c082b19080c5edfffe';
  for (const [body, count, refused] of [
    [partial + '01' + invalid + '0000', 1, '1'],
    [partial + '02' + invalid + '00814200000000', 2, '2'],
    [partial + '01' + invalid + '00814a00000000', 2, '1'],
    [partial + '02' + invalid + '00815200000000', 3, '2'],
    [partial + '01' + invalid + '02' + invalid + '00815e00000000', 2, '12'],
    ['0000816400000000', 2, '']
  ]) {
    const reply = new SetMultiVariablesResponse(2);
    reply.deserialize(new Reader(Buffer.from('000100' + body, 'hex')));
    const errors = Array(count + 2).fill(0n);
    assert.equal(reply.tryApplyWriteErrors(errors, 1, count), true);
    assert.deepEqual(errors, errors.map((_, i) => refused.includes(String(i)) ? 0x800989001176fffen : 0n));
  }
});

test('invalid partial write replies reject the whole chunk before mutating results', async () => {
  const partial = 19n;
  for (const [status, hex, malformed] of [
    [0x8020ab001992fff4n, '010100'], [0x202c800100000013n, '010100'],
    [partial, '00'], [partial, '010000'], [partial, '0101030100'],
    [partial, '', true], [partial, '01c082', true], [partial, '0101010100', true]
  ]) {
    const { session } = fixture(request => {
      const body = new Writer().bytes(Buffer.from(hex, 'hex'));
      if (!malformed) body.vlq(request.sequenceNumber + request.integrityId);
      return response(request, body, status);
    });
    const result = await session.writeValues([1, 2].map(n => ItemAddress.datablock(1, n)), [new ValueDInt(1), new ValueDInt(2)]);
    assert.equal(result.result, malformed ? S7Consts.errIsoInvalidPDU : S7Consts.errCliFunctionRefused, hex);
    assert.deepEqual(result.errors, [0n, 0n]);
    if (hex === '0101010100') assert.match(session.lastErrorDetail, /Duplicate SetMultiVariables item 1/);
  }
});
