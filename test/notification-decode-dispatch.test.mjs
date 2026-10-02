import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Reader, GetVariableRequest } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('malformed notifications reject the waiting caller while preserving C# protocol state across queued/idle/active delivery', async () => {
  const cases = vectors.filter(v => v.kind === 'notificationDecodeDispatch' && v.mode === 'notification'); assert.equal(cases.length, 54);
  for (const v of cases) for (const mode of ['queued', 'idle', 'active']) {
    let faults = 0;
    const session = new NativeProtocolSession({ readTimeout: 100, receiveFailed() { faults++; } });
    session.setSessionIds(42, 43); session.lastError = 123;
    const key = session.omsSecret = Buffer.alloc(32), original = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    let pending;
    if (mode === 'queued') session.enqueueReceivedPdu(Buffer.from(v.hex, 'hex'));
    else if (mode === 'idle') session.onDataReceived(Buffer.from(v.hex, 'hex'));
    if (mode !== 'active') pending = session.waitForNotification(42, 1000);
    else { pending = session.waitForNotification(42, 1000); session.onDataReceived(Buffer.from(v.hex, 'hex')); }
    let result = null, error;
    try { result = (await pending).result; } catch (failure) { error = failure; }
    const label = `${mode}/${v.hex}`;
    assert.equal(result, v.result, label); assert.equal(error?.name ?? null, v.errorType, label); assert.equal(error?.message ?? null, v.message, label);
    assert.equal(session.lastError, v.lastError, label); assert.equal(session.sessionId, v.sessionId, label); assert.equal(session.sessionId2, v.sessionId2, label);
    assert.equal(session.omsSecret === key, v.keyRetained, label); assert.equal(session.receivedPdu === original, v.pduRetained, label);
    assert.equal(session.hasWaitingNotification, false, label); assert.equal(faults, 0, label);
    assert.equal((await session.receiveNextS7plusPdu(1)).result, v.rawResult, label);
    session.closeTransport();
  }
});

test('response waits propagate C# notification decode exceptions without mapping them to transport errors', async () => {
  const cases = vectors.filter(v => v.kind === 'notificationDecodeDispatch' && v.mode !== 'notification'); assert.equal(cases.length, 108);
  for (const v of cases) for (const delivery of ['queued', 'active']) {
    let faults = 0, closes = 0;
    const session = new NativeProtocolSession({ readTimeout: 1000, receiveFailed() { faults++; } });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
    wire.client.socket = { connected: true, setTimeouts() {}, async send() { return 0; }, close() { closes++; return 0; } };
    session.setSessionIds(42, 43); session.lastError = 123; session.lastErrorDetail = 'retained';
    const key = session.omsSecret = Buffer.alloc(32), original = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    if (delivery === 'queued') session.enqueueReceivedPdu(Buffer.from(v.hex, 'hex'));
    const request = new GetVariableRequest(2); request.sequenceNumber = 7;
    const pending = v.mode === 'sendWait' ? session.sendFunctionAndWait(request)
      : session.waitForExpectedResponse(request.functionCode, 7, 1000, () => {}, error => session.rejectExpectedResponse(error));
    if (delivery === 'active') session.onDataReceived(Buffer.from(v.hex, 'hex'));
    let result = null, error;
    try { const returned = await pending; result = typeof returned === 'number' ? returned : 0; } catch (failure) { error = failure; }
    const label = `${v.mode}/${delivery}/${v.hex}`;
    assert.equal(result, v.result, label); assert.equal(error?.name ?? null, v.errorType, label); assert.equal(error?.message ?? null, v.message, label);
    assert.equal(session.lastError, v.lastError, label); assert.equal(session.lastErrorDetail, 'retained', label);
    assert.equal(session.sessionId, v.sessionId, label); assert.equal(session.sessionId2, v.sessionId2, label);
    assert.equal(session.sequenceNumber, v.sequence, label); assert.equal(session.integrityId, v.integrity, label);
    assert.equal(session.omsSecret === key, v.keyRetained, label); assert.equal(session.receivedPdu === original, v.pduRetained, label);
    assert.equal(session.hasExpectedResponse, false, label); assert.equal(faults, 0, label); assert.equal(closes, 0, label);
    assert.equal((await session.receiveNextS7plusPdu(1)).result, v.rawResult, label);
    session.closeTransport();
  }
});
