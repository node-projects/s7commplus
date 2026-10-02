import test from 'node:test';
import assert from 'node:assert/strict';
import { Reader, Writer, Ids } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { Functioncode } from '../dist/constants.js';
import { S7CommPlusProtocolControl } from '../dist/internal/protocol-control.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
test('CPU control uses acknowledged state writes and C# failure/disconnect rules', async () => {
  for (const scenario of ['success', 'sendError', 'invalidReply', 'checkError', 'rejected']) {
    for (const native of [false, true]) {
    let disconnected = false, checked = false;
    const session = {
      async sendFunctionAndWait(request) {
        assert.equal(request.inObjectId, Ids.NativeObjects_theCPUexecUnit_Rid);
        assert.equal(request.address, Ids.CPUexecUnit_operatingStateReq);
        assert.equal(request.value.getValue(), 3);
        assert.notEqual(request.transportFlags, 0x74);
        return scenario === 'sendError' ? 77 : 0;
      },
      get receivedPdu() {
        return scenario === 'invalidReply' ? new Reader(Buffer.from([2, 0])) : new Reader(new Writer()
          .u8(2).u8(0x32).u16(0).u16(Functioncode.SetVariable).u16(0).u16(1).u8(0)
          .vlq(scenario === 'rejected' ? 9 : 0).vlq(1).build());
      },
      checkResponse() { checked = true; return scenario === 'checkError' ? 88 : 0; },
      async disconnectTransport() { disconnected = true; },
    };
    let result;
    if (native) {
      const owner = new NativeProtocolSession({ readTimeout: 100, disconnect() { disconnected = true; } });
      owner.sendFunctionAndWait = session.sendFunctionAndWait;
      owner.checkResponse = session.checkResponse;
      Object.defineProperty(owner, 'receivedPdu', { get: () => session.receivedPdu });
      result = await owner.setCpuOperatingState(3);
    } else result = await new S7CommPlusProtocolControl(session).setPlcOperatingState(3);
    assert.equal(result, { success: 0, sendError: 77, invalidReply: S7Consts.errIsoInvalidPDU12, checkError: 88, rejected: S7Consts.errCliInvalidParams }[scenario]);
    assert.equal(disconnected, ['sendError', 'invalidReply'].includes(scenario));
    assert.equal(checked, !disconnected);
    }
  }
});
