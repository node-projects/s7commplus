import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Reader, S7Consts } from '../dist/index.js';
import { FrameDecoder } from '../dist/protocol.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('actual receive-loop failures close sockets but retain C# protocol state and publish one channel error', async () => {
  const cases = vectors.filter(v => v.kind === 'receiveFault'); assert.equal(cases.length, 6);
  await compareReceiveFaults(cases);
});
test('system-event prefixes and malformed values retain C# receive-loop error diagnostics and protocol ownership', async () => {
  const cases = vectors.filter(v => v.kind === 'systemEventReceiveFault'); assert.equal(cases.length, 376);
  assert.equal(cases.filter(v => v.clientDetail?.startsWith('Receive failed:')).length, 2);
  await compareReceiveFaults(cases);
});
async function compareReceiveFaults(cases) {
  for (const v of cases) for (const callback of [false, true]) {
    let closes = 0, publicFaults = 0;
    const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {},
      ...(callback ? { receiveFailed() { publicFaults++; } } : {}) });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
    session.setSessionIds(42, 43);
    const key = session.omsSecret = Buffer.alloc(32), original = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    const legacyKey = Buffer.alloc(24, 0x55);
    session.legacyAuthentication = { sessionKey: legacyKey, publicKey: Buffer.alloc(64), keyBlob: Buffer.alloc(216), keyFamily: 3 };
    wire.setLegacySessionKey(legacyKey); const packetKey = wire.legacySessionKey;
    session.sequenceNumber = 7; session.integrityId = 8; session.integrityIdSet = 9;
    session.lastErrorDetail = 'retained detail';
    const packet = v.packetHex ? Buffer.from(v.packetHex, 'hex') : null; let offset = 0;
    wire.client.socket = { get connected() { return closes === 0; }, async receive(bytes, start, size) {
      if (!packet || offset >= packet.length) return v.code;
      packet.copy(bytes, start, offset, offset + size); offset += size; return 0;
    }, close() { closes++; return 0; } };
    wire.client.stopReceive = false;
    await wire.client.runThread();
    if (packet) assert.equal(offset, v.bytesRead, v.eventHex);
    if (v.kind === 'interleavedSystemEventReceiveFault') assert.equal(wire.decoder.version !== undefined, v.fragmented);
    assert.equal(closes, v.closes); assert.equal(wire.client.connected, v.connected);
    assert.equal(wire.client.lastError(), v.clientLastError);
    if (packet) assert.equal(wire.client.lastErrorDetail, v.clientDetail, v.eventHex);
    assert.equal(session.lastError, v.lastError); assert.equal(session.sessionId, v.sessionId); assert.equal(session.sessionId2, v.sessionId2);
    assert.equal(session.sequenceNumber, v.sequence); assert.equal(session.integrityId, v.integrity); assert.equal(session.integrityIdSet, v.integritySet);
    assert.equal(session.omsSecret === key, v.keyRetained); assert.equal(session.receivedPdu === original, v.pduRetained);
    assert.equal(session.legacyAuthentication?.sessionKey === legacyKey, v.legacyKeyRetained);
    assert.equal(legacyKey.toString('hex'), v.legacyKeyHex); assert.equal(session.legacyDigestActive, v.legacyDigestActive);
    assert.deepEqual(packetKey, Buffer.alloc(24)); assert.equal(wire.legacySessionKey, undefined);
    assert.equal(session.isoTransport, wire); assert.equal(publicFaults, 0); assert.equal(session.lastErrorDetail, 'retained detail');
    for (const expected of v.reads) {
      if (['headerReceiveFault', 'digestReceiveFault'].includes(v.kind) && expected.result === S7Consts.errCliJobTimeout) {
        assert.equal(session.tryDequeueReceivedPdu(), null); continue;
      }
      const read = await session.receiveNextS7plusPdu(1);
      assert.deepEqual({ result: read.result, hex: read.pdu?.buffer.toString('hex') ?? null }, expected);
    }
    session.closeTransport(); assert.equal(session.sessionId, 0); assert.equal(session.omsSecret, undefined);
  }
}

test('legacy digest failures publish C# channel errors and preserve continuations, keys and following PDUs', async () => {
  const cases = vectors.filter(v => v.kind === 'digestReceiveFault'); assert.equal(cases.length, 292);
  await compareReceiveFaults(cases);
});

test('digest error publication and late trailers match C# recovery across every failed-packet split', () => {
  const cases = vectors.filter(v => v.kind === 'digestReceiveFault'); assert.equal(cases.length, 292);
  for (const v of cases) {
    const packet = Buffer.from(v.packetHex, 'hex'), frames = [];
    for (let offset = 0; offset < packet.length;) {
      const size = packet.readUInt16BE(offset + 2); frames.push(packet.subarray(offset + 7, offset + size)); offset += size;
    }
    const frame = frames[v.fragments];
    for (let split = 0; split <= frame.length; split++) {
      const results = [], decoder = new FrameDecoder(undefined, result => results.push({ result, hex: null }));
      decoder.setLegacySessionKey(Buffer.alloc(24, 0x55));
      const feed = bytes => { for (const pdu of decoder.push(bytes)) results.push({ result: 0, hex: pdu.toString('hex') }); };
      if (v.fragments) feed(frames[0]);
      feed(frame.subarray(0, split)); feed(frame.subarray(split));
      if (v.following) feed(frames.at(-1));
      assert.deepEqual(results, v.reads.filter(read => read.result !== v.code && read.result !== S7Consts.errCliJobTimeout), `${v.fragments}/${v.following}/${v.digestHex}/${split}`);
      assert.equal(decoder.version !== undefined, v.fragmented);
    }
  }
});

test('invalid frame headers publish C# protocol errors and retain following messages and receive-loop state', async () => {
  const cases = vectors.filter(v => v.kind === 'headerReceiveFault'); assert.equal(cases.length, 2028);
  await compareReceiveFaults(cases);
});

test('header error publication matches C# at every header split and preserves the next packet', () => {
  const cases = vectors.filter(v => v.kind === 'headerReceiveFault'); assert.equal(cases.length, 2028);
  for (const v of cases) for (let split = 0; split <= 4; split++) {
    const results = [], decoder = new FrameDecoder(undefined, result => results.push({ result, hex: null }));
    if (v.fragments) assert.deepEqual(decoder.push(Buffer.from('720100020102', 'hex')), []);
    const bytes = Buffer.from(v.headerHex, 'hex');
    assert.deepEqual(decoder.push(bytes.subarray(0, split)), []);
    assert.deepEqual(decoder.push(bytes.subarray(split)), []);
    if (v.following) for (const pdu of decoder.push(Buffer.from('72020002030472020000', 'hex'))) results.push({ result: 0, hex: pdu.toString('hex') });
    assert.deepEqual(results, v.reads.filter(read => read.result !== v.code && read.result !== S7Consts.errCliJobTimeout));
    assert.equal(decoder.version !== undefined, v.fragmented);
  }
});

test('nonempty system events interrupting fragments match C# receive-loop diagnostics and unread continuation ownership', async () => {
  const cases = vectors.filter(v => v.kind === 'interleavedSystemEventReceiveFault'); assert.equal(cases.length, 66);
  await compareReceiveFaults(cases);
});

test('interleaved-event failures retain C# decoder diagnostics at every TCP split position', () => {
  const cases = vectors.filter(v => v.kind === 'interleavedSystemEventReceiveFault'); assert.equal(cases.length, 66);
  for (const v of cases) {
    const packet = Buffer.from(v.packetHex, 'hex'), chunks = [];
    for (let offset = 0; offset < packet.length;) {
      const size = packet.readUInt16BE(offset + 2); chunks.push(packet.subarray(offset + 7, offset + size)); offset += size;
    }
    const bytes = Buffer.concat(chunks);
    for (let split = 0; split <= bytes.length; split++) {
      const decoder = new FrameDecoder(); decoder.setLegacySessionKey(Buffer.alloc(24, 0x55));
      let failure;
      try { decoder.push(bytes.subarray(0, split)); decoder.push(bytes.subarray(split)); }
      catch (error) { failure = error; }
      assert.ok(failure, `${v.version}/${v.fragments}/${split}`);
      assert.equal(`Receive failed: ${failure.name}: ${failure.message}`, v.clientDetail);
      assert.equal(decoder.version !== undefined, v.fragmented);
    }
  }
});
