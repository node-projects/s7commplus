import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Reader, GetVariableRequest, S7Consts } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('system events match C# publication, wait results and retained protocol state without callback teardown', async () => {
  const cases = vectors.filter(v => v.kind === 'systemEventDispatch'); assert.equal(cases.length, 33);
  for (const v of cases) for (const delivery of ['idle', 'active']) {
    let faults = 0, closes = 0;
    const session = new NativeProtocolSession({ readTimeout: 100, receiveFailed() { faults++; } });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
    wire.client.socket = { connected: true, setTimeouts() {}, close() { closes++; return 0; } };
    session.setSessionIds(42, 43); session.lastError = 123;
    const key = session.omsSecret = Buffer.alloc(32), legacyKey = Buffer.alloc(24, 0x55), original = session.receivedPdu = new Reader(Buffer.from([0xa5]));
    session.legacyAuthentication = { sessionKey: legacyKey, publicKey: Buffer.alloc(64), keyBlob: Buffer.alloc(216), keyFamily: 3 };
    if (delivery === 'idle') session.onDataReceived(Buffer.from(v.hex, 'hex'));
    let pending;
    if (v.mode === 'raw') pending = session.receiveNextS7plusPdu(25).then(read => read.result);
    else if (v.mode === 'notification') pending = session.waitForNotification(42, 25).then(read => read.result);
    else {
      const request = new GetVariableRequest(2); request.sequenceNumber = 7;
      pending = session.waitForExpectedResponse(request.functionCode, 7, 25, () => {}, error => {
        session.rejectExpectedResponse(Object.assign(new Error('wait result'), { errorCode: typeof error === 'number' ? error : S7Consts.errCliJobTimeout }));
      }).then(() => 0, error => error.errorCode);
    }
    if (delivery === 'active') session.onDataReceived(Buffer.from(v.hex, 'hex'));
    const label = `${v.mode}/${delivery}/${v.hex}`;
    assert.equal(await pending, v.result, label); assert.equal(session.lastError, v.lastError, label);
    assert.equal(session.sessionId, v.sessionId, label); assert.equal(session.sessionId2, v.sessionId2, label);
    assert.equal(session.omsSecret === key, v.keyRetained, label); assert.equal(session.receivedPdu === original, v.pduRetained, label);
    assert.equal(session.legacyAuthentication?.sessionKey === legacyKey, v.legacyKeyRetained, label); assert.equal(session.legacyDigestActive, v.legacyDigestActive, label);
    assert.equal(closes, 0, label); assert.equal(faults, 0, label); assert.equal(wire.isConnected, true, label);
    assert.equal((await session.receiveNextS7plusPdu(1)).result, v.rawResult, label);
    assert.equal(session.hasExpectedResponse, false, label); assert.equal(session.hasWaitingNotification, false, label);
    session.closeTransport();
  }
});
