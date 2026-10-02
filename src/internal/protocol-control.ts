// SetPlcOperatingState from S7CommPlusProtocolSession.cs. LGPL-3.0-or-later.
import { Ids } from '../constants.js';
import { SetVariableRequest } from '../core/basic-requests.js';
import { SetVariableResponse } from '../core/set-variable-response.js';
import { ValueDInt } from '../core/primitive-values.js';
import { S7Consts } from '../net/errors.js';
import type { IS7CommPlusProtocolSession } from './protocol-session.js';
export class S7CommPlusProtocolControl {
  constructor(private readonly session: IS7CommPlusProtocolSession) {}
  async setPlcOperatingState(state: number): Promise<number> {
    const request = new SetVariableRequest(2);
    request.inObjectId = Ids.NativeObjects_theCPUexecUnit_Rid;
    request.address = Ids.CPUexecUnit_operatingStateReq;
    request.value = new ValueDInt(state);
    const result = await this.session.sendFunctionAndWait(request);
    if (result !== 0) { await this.session.disconnectTransport(); return result; }
    const response = SetVariableResponse.deserializeFromPdu(this.session.receivedPdu);
    if (response === null) { await this.session.disconnectTransport(); return S7Consts.errIsoInvalidPDU12; }
    const checked = this.session.checkResponse(request, response);
    if (checked !== 0) return checked;
    return response.returnValue !== 0n ? S7Consts.errCliInvalidParams : 0;
  }
}
