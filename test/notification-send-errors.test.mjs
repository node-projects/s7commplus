import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Reader, GetVariableRequest } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const options = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 };

async function compareNotificationSends(cases) {
  for (const v of cases) {
    let closes = 0, faults = 0;
    const data = v.notificationPdu !== null;
    const session = new NativeProtocolSession({ readTimeout: data ? 25 : 1000, disconnect() {}, receiveFailed() { faults++; } });
    session.setSessionIds(42, 43);
    const key = session.omsSecret = Buffer.alloc(32), original = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    const wire = session.createTransport(options), notificationResults = [];
    // Both waits are already active when publication occurs. C#'s two reads in its send callback
    // establish which one consumes the single channel error and what remains for the next read.
    const first = session.waitForNotification(42, data ? 25 : 1000), second = session.waitForNotification(43, 25);
    wire.client.socket = { connected: true, setTimeouts() {}, async send() {
      if (data) session.onDataReceived(Buffer.from(v.notificationPdu, 'hex'));
      else session.publishReceiveError(v.receiveError);
      for (const [id, promise] of [[42, first], [43, second]]) {
        const received = await promise;
        notificationResults.push({ id, result: received.result, notificationId: received.notification?.subscriptionObjectId ?? null });
      }
      return v.sendError;
    }, close() { closes++; return 0; } };
    const request = new GetVariableRequest(2);
    const result = await (v.wait ? session.sendFunctionAndWait(request) : session.sendFunction(request));
    const label = JSON.stringify({ wait: v.wait, sendError: v.sendError, receiveError: v.receiveError });
    assert.equal(result, v.result, label); assert.equal(session.lastError, v.lastError);
    assert.equal(wire.client.lastError(), v.clientLastError); assert.deepEqual(notificationResults, v.notificationResults);
    assert.equal(closes, v.closes); assert.equal(faults, 0);
    assert.equal(request.sequenceNumber, v.SequenceNumber); assert.equal(request.integrityId, v.IntegrityId);
    assert.equal(session.sessionId, v.sessionId); assert.equal(session.sessionId2, v.sessionId2);
    assert.equal(session.omsSecret === key, v.keyRetained); assert.equal(session.receivedPdu === original, v.pduRetained);
    assert.equal(session.receivedPdu.buffer.toString('hex'), v.pduHex);
    const raw = await session.receiveNextS7plusPdu(1);
    assert.equal(raw.result, v.rawResult); assert.equal(raw.pdu?.buffer.toString('hex') ?? null, v.rawHex);
    assert.equal(session.hasExpectedResponse, false); assert.equal(session.hasWaitingNotification, false);
    session.closeTransport();
  }
}

test('notification dispatch during sends consumes a receive error once and retains C# send/state results', async () => {
  const cases = vectors.filter(v => v.kind === 'notificationDuringSendError'); assert.equal(cases.length, 8);
  await compareNotificationSends(cases);
});

test('notifications received during sends reach their waiter and retain C# unmatched-wait and request results', async () => {
  const cases = vectors.filter(v => v.kind === 'notificationDuringSendData'); assert.equal(cases.length, 8);
  await compareNotificationSends(cases);
});
