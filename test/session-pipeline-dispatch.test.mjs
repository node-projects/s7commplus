import test from 'node:test';
import assert from 'node:assert/strict';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { GetMultiVariablesRequest, SetMultiVariablesRequest } from '../dist/core/multi-variable-requests.js';
import { ExploreRequest } from '../dist/core/explore-request.js';
import { GetVarSubstreamedRequest, GetVariableRequest } from '../dist/core/basic-requests.js';
import { S7CommPlusSecurityMode } from '../dist/security.js';
import { S7Consts } from '../dist/net/errors.js';
import { Opcode } from '../dist/constants.js';
import { Writer } from '../dist/binary.js';

function reply(request) {
  return new Writer().u8(2).u8(Opcode.Response).u16(0).u16(request.functionCode)
    .u16(0).u16(request.sequenceNumber).u8(0x34).vlq(0).build();
}

test('pipelined read dispatch reserves responses during sends and accepts out-of-order sequences across wrap', async () => {
  const session = new NativeProtocolSession({ sessionId: 1, readTimeout: 2000 });
  session.resetRequestCounters(65534);
  const sent = [];
  session.wireTransport = { setTransportTimeouts() {}, send(_payload, _version, _report, fragment) {
    assert.equal(fragment, true);
    return new Promise(resolve => sent.push(resolve));
  } };
  const first = new GetMultiVariablesRequest(2), second = new GetMultiVariablesRequest(2);
  const one = session.sendPipelinedReadRequest(first), two = session.sendPipelinedReadRequest(second);
  assert.deepEqual([first.sequenceNumber, second.sequenceNumber], [65535, 1]);
  // A notification poll must not consume a read response even if a send is still pending.
  const polling = session.waitForNotification(90, 2000);
  session.onDataReceived(reply(second));
  session.onDataReceived(reply(first));
  sent.forEach(finish => finish());
  for (const [promise, request] of [[two, second], [one, first]]) {
    const { result, pdu } = await promise;
    assert.equal(result, 0);
    assert.equal(pdu.offset, 0);
    assert.deepEqual(pdu.buffer, reply(request));
  }
  assert.equal(session.hasExpectedResponse, false);
  session.resetNotifications();
  assert.equal((await polling).result, S7Consts.errTCPNotConnected);
});

test('pipelined reads reject reused sequence numbers and release all outstanding reads on transport failure', async () => {
  const session = new NativeProtocolSession({ sessionId: 1, readTimeout: 2000 });
  session.wireTransport = { setTransportTimeouts() {}, send() {} };
  const one = session.sendPipelinedReadRequest(new GetMultiVariablesRequest(2));
  const two = session.sendPipelinedReadRequest(new GetMultiVariablesRequest(2));
  session.resetRequestCounters();
  const duplicate = await session.sendPipelinedReadRequest(new GetMultiVariablesRequest(2));
  assert.equal(duplicate.result, S7Consts.errIsoInvalidPDU5);
  session.publishReceiveError(S7Consts.errTCPConnectionReset);
  for (const pending of [one, two])
    assert.deepEqual(await pending, { result: S7Consts.errTCPConnectionReset, pdu: null });
  assert.equal(session.hasExpectedResponse, false);
});

test('plaintext uses firmware-specific trailers without advancing integrity counters', () => {
  const session = new NativeProtocolSession({ sessionId: 1 });
  session.negotiatedSecurityMode = S7CommPlusSecurityMode.Plaintext;
  assert.equal(session.protocolSession.isPlaintextSession, true);
  for (const request of [new ExploreRequest(2), new SetMultiVariablesRequest(2)]) {
    session.prepareRequest(request);
    assert.equal(request.withIntegrityId, false);
  }
  const streamed = new GetVarSubstreamedRequest(2);
  session.prepareRequest(streamed);
  assert.equal(streamed.useOldFirmwareV2IntegrityFraming, true);
  assert.equal(streamed.integrityId, 0);
  const read = new GetVariableRequest(2);
  session.prepareRequest(read);
  assert.equal(read.integrityId, 1);
  session.negotiatedSecurityMode = S7CommPlusSecurityMode.Tls;
  assert.equal(session.protocolSession.isPlaintextSession, false);
  const write = new SetMultiVariablesRequest(2);
  session.prepareRequest(write);
  assert.equal(write.integrityId, 1);
});
