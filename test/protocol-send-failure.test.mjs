import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Reader, Writer, Opcode, Functioncode, SetVariableRequest, ValueByteArray, ValueStruct, ValueUSIntArray } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const options = { address: '127.0.0.1', port: 102, localTsap: 0x600,
  remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 };
function response(request) {
  return new Writer().u8(2).u8(Opcode.Response).u16(0).u16(request.functionCode).u16(0)
    .u16(request.sequenceNumber).u8(0x34).vlq(0).vlq(request.integrityId).build();
}

async function comparePacketSends(cases) {
  for (const v of cases) {
    let failures = 0, closes = 0;
    const session = new NativeProtocolSession({ readTimeout: 1000, disconnect() {}, receiveFailed() { failures++; } });
    session.setSessionIds(42, 43);
    const secret = session.omsSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    const initialPdu = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    const wire = session.createTransport(options);
    // Use the native S7Client packet writer, with the same injected transport as the C# oracle.
    let onSend;
    wire.client.socket = { connected: true, setTimeouts() {}, async send(packet, size) {
      await new Promise(resolve => setImmediate(resolve));
      return onSend(packet.subarray(0, size));
    }, close() { closes++; return 0; } };
    wire.on('failure', () => failures++);
    for (let attempt = 0; attempt < 2; attempt++) {
      const expected = v.attempts[attempt], packets = [];
      session.lastError = 123;
      const request = new SetVariableRequest(2);
      request.inObjectId = 77; request.address = 128;
      request.value = new ValueByteArray(Array.from({ length: 1000 }, (_, i) => i & 255));
      onSend = packet => {
        packets.push(packet.toString('hex'));
        if (attempt === 0 && packets.length === v.publishAt) {
          if (v.eventHex) session.onDataReceived(Buffer.from(v.eventHex, 'hex'));
          else session.publishReceiveError(v.receiveError);
        }
        if (attempt === 0 && packets.length === v.failAt && v.sendError !== 0) return v.sendError;
        if (v.wait && packet.subarray(-4).equals(Buffer.from([0x72, 2, 0, 0]))) session.onDataReceived(response(request));
        return 0;
      };
      const result = await (v.wait ? session.sendFunctionAndWait(request) : session.sendFunction(request));
      assert.equal(result, expected.result, JSON.stringify({ wait: v.wait, sendError: v.sendError, failAt: v.failAt, receiveError: v.receiveError, publishAt: v.publishAt, eventHex: v.eventHex, attempt }));
      assert.equal(session.lastError, expected.lastError); assert.equal(wire.client.lastError(), expected.clientLastError);
      assert.deepEqual(packets, expected.packets); assert.equal(closes, expected.closes); assert.equal(failures, 0);
      assert.equal(request.sequenceNumber, expected.SequenceNumber); assert.equal(request.integrityId, expected.IntegrityId);
      assert.equal(session.sessionId, expected.sessionId); assert.equal(session.sessionId2, expected.sessionId2);
      assert.equal(session.omsSecret === secret, expected.keyRetained);
      assert.equal(session.receivedPdu.buffer.toString('hex'), expected.pduHex);
      assert.equal(session.receivedPdu === initialPdu, expected.pduRetained);
      assert.equal(session.receivedPdu.offset, expected.pduPosition); assert.equal(session.hasExpectedResponse, false);
    }
    for (const expected of v.reads) {
      const received = await session.receiveNextS7plusPdu(1);
      assert.equal(received.result, expected.result); assert.equal(received.pdu?.buffer.toString('hex') ?? null, expected.hex);
    }
    session.closeTransport();
  }
}

test('actual ISO packet sends retain C# errors, protocol state, fragmentation and subsequent retry behavior', async () => {
  const cases = vectors.filter(v => v.kind === 'protocolSendFailure'); assert.equal(cases.length, 24);
  await comparePacketSends(cases);
});

test('combined send and receive failures retain C# error precedence, protocol LastError and retry queues', async () => {
  const cases = vectors.filter(v => v.kind === 'protocolSendReceiveFailure'); assert.equal(cases.length, 72);
  await comparePacketSends(cases);
});

test('system events arriving during ISO sends retain C# error precedence and subsequent retry queues', async () => {
  const cases = vectors.filter(v => v.kind === 'protocolSendSystemEvent'); assert.equal(cases.length, 264);
  await comparePacketSends(cases);
});

test('response acceptance and receive timeout begin after the asynchronous send completes', async () => {
  for (const sendError of [0, S7Consts.errTCPDataSend]) {
    const session = new NativeProtocolSession({ readTimeout: 10, disconnect() {} });
    session.setSessionIds(42, 43); const wire = session.createTransport(options);
    let release, started;
    const sending = new Promise(resolve => { started = resolve; });
    const gate = new Promise(resolve => { release = resolve; });
    const request = new SetVariableRequest(2); request.value = new ValueByteArray([1]);
    wire.client.socket = { connected: true, setTimeouts() {}, async send() {
      session.onDataReceived(response(request)); started(); await gate; return sendError;
    }, close() { return 0; } };
    let settled = false;
    const result = session.sendFunctionAndWait(request).then(value => { settled = true; return value; });
    await sending; await new Promise(resolve => setTimeout(resolve, 30)); assert.equal(settled, false);
    release(); assert.equal(await result, sendError);
    assert.equal(session.lastError, 0); assert.equal(session.sessionId, 42);
    assert.equal(session.hasExpectedResponse, false);
    session.closeTransport();
  }
});

test('actual packet send failures in password login match C# transport-only cleanup', async () => {
  const cases = vectors.filter(v => v.kind === 'legitimationCleanup'); assert.equal(cases.length, 9);
  for (const v of cases) {
    let closes = 0, failures = 0;
    const session = new NativeProtocolSession({ readTimeout: 1000, disconnect() {}, receiveFailed() { failures++; } });
    session.setSessionIds(42, 43);
    const version = session.serverSessionVersion = new ValueStruct(123);
    session.omsSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    const wire = session.createTransport(options), requests = [];
    wire.client.socket = { connected: true, setTimeouts() {}, async send(packet, size) {
      await new Promise(resolve => setImmediate(resolve));
      requests.push(packet.subarray(11, size - 4).toString('hex'));
      if ((v.mode === 'challengeSendError' && requests.length === 1) || (v.mode === 'responseSendError' && requests.length === 2)) return S7Consts.errTCPDataSend;
      const functionCode = packet.readUInt16BE(14), sequence = packet.readUInt16BE(18);
      const body = new Writer().u8(2).u8(Opcode.Response).u16(0).u16(functionCode).u16(0).u16(sequence).u8(0x34)
        .vlq(functionCode === Functioncode.SetVariable && v.mode === 'denied' ? 0x8000n : 0n);
      if (functionCode === Functioncode.GetVarSubStreamed) {
        body.u8(0); new ValueUSIntArray(Array.from({ length: v.mode === 'short' ? 19 : 20 }, (_, i) => i * 7)).serialize(body);
      }
      body.vlq(1); session.onDataReceived(body.build()); return 0;
    }, close() { closes++; return 0; } };
    const result = v.modern ? await session.legitimateNew('password', 'operator') : await session.legitimateLegacy('password');
    assert.equal(result, v.result); assert.deepEqual(requests, v.requests); assert.equal(closes, v.closes);
    assert.equal(failures, 0); assert.equal(session.sessionId, v.sessionId); assert.equal(session.sessionId2, v.sessionId2);
    assert.equal(session.serverSessionVersion, version); assert.equal(session.omsSecret.toString('hex'), v.key);
    assert.equal(session.lastError, v.lastError); assert.equal(session.hasExpectedResponse, false);
    session.closeTransport();
  }
});
