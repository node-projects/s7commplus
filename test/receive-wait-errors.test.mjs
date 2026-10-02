import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { GetVariableRequest, Reader } from '../dist/index.js';
import { S7CommPlusErrorClassifier } from '../dist/internal/error-classifier.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const options = { address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 };

test('response and notification waits match C# transient polling, queued error order and retained protocol state', async () => {
  const cases = vectors.filter(v => v.kind === 'receiveWaitError'); assert.equal(cases.length, 48);
  for (const v of cases) {
    let faults = 0;
    const session = new NativeProtocolSession({ readTimeout: 10, disconnect() {}, receiveFailed() { faults++; } });
    session.setSessionIds(42, 43);
    const key = session.omsSecret = Buffer.alloc(32), original = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    const match = Buffer.from(v.match, 'hex');
    const publish = () => {
      if (v.order === 'matchThenError') session.enqueueReceivedPdu(match);
      session.publishReceiveError(v.errorCode);
      if (v.order === 'errorThenMatch') session.enqueueReceivedPdu(match);
    };
    if (!['sendWait', 'send'].includes(v.mode)) publish();
    let result = 0, notificationId = null, returned;
    if (v.mode === 'notification') {
      const received = await session.waitForNotification(42, 10);
      result = received.result; notificationId = received.notification?.subscriptionObjectId ?? null;
    } else if (v.mode === 'sendWait' || v.mode === 'send') {
      const wire = session.createTransport(options);
      wire.client.socket = { connected: true, setTimeouts() {}, async send() {
        await new Promise(resolve => setImmediate(resolve)); publish(); return 0;
      }, close() { return 0; } };
      const request = new GetVariableRequest(2);
      result = await (v.mode === 'sendWait' ? session.sendFunctionAndWait(request) : session.sendFunction(request));
    } else {
      try {
        returned = await session.waitForExpectedResponse(v.function, v.sequence, 10, () => {}, error => {
          result = typeof error === 'number' ? error : S7Consts.errCliJobTimeout;
          session.rejectExpectedResponse(typeof error === 'number'
            ? S7CommPlusErrorClassifier.createException('Receive', 'plc', error) : error);
        });
      } catch {}
    }
    const label = JSON.stringify({ mode: v.mode, errorCode: v.errorCode, order: v.order });
    assert.equal(result, v.result, label); assert.equal(session.lastError, v.lastError, label);
    assert.equal(notificationId, v.notificationId);
    assert.equal((returned ?? session.receivedPdu).buffer.toString('hex'), v.pduHex, label);
    assert.equal((returned ?? session.receivedPdu) === original, v.pduRetained);
    assert.equal(session.sessionId, v.sessionId); assert.equal(session.sessionId2, v.sessionId2);
    assert.equal(session.omsSecret === key, v.keyRetained); assert.equal(faults, 0);
    for (const expected of v.reads) {
      const raw = await session.receiveNextS7plusPdu(1);
      assert.equal(raw.result, expected.result); assert.equal(raw.pdu?.buffer.toString('hex') ?? null, expected.hex);
    }
    session.closeTransport();
  }
});

test('errors published during active waits wake fatal errors and retain polling waits until their match', async () => {
  for (const notification of [false, true]) {
    for (const errorCode of [S7Consts.errTCPReceiveTimeout, S7Consts.errCliJobTimeout, S7Consts.errTCPConnectionReset, S7Consts.errIsoInvalidPDU]) {
      const session = new NativeProtocolSession({ readTimeout: 1000, disconnect() {} }); session.setSessionIds(42, 43);
      const v = vectors.find(v => v.kind === 'receiveWaitError' && v.mode === (notification ? 'notification' : 'sendWait'));
      let settled = false, request;
      if (!notification) {
        const wire = session.createTransport(options);
        wire.client.socket = { connected: true, setTimeouts() {}, async send() { return 0; }, close() { return 0; } };
        request = new GetVariableRequest(2);
      }
      const pending = (notification ? session.waitForNotification(42, 1000) : session.sendFunctionAndWait(request))
        .then(result => { settled = true; return notification ? result.result : result; });
      await new Promise(resolve => setImmediate(resolve));
      session.publishReceiveError(errorCode);
      const polling = errorCode === S7Consts.errTCPReceiveTimeout || errorCode === S7Consts.errCliJobTimeout;
      if (polling) {
        await new Promise(resolve => setImmediate(resolve)); assert.equal(settled, false);
        session.onDataReceived(Buffer.from(v.match, 'hex'));
      }
      assert.equal(await pending, polling ? 0 : errorCode);
      assert.equal(session.lastError, errorCode);
      assert.equal(session.sessionId, 42); assert.equal(session.sessionId2, 43);
      assert.equal(session.hasExpectedResponse, false); assert.equal(session.hasWaitingNotification, false);
      session.closeTransport();
    }
  }
});
