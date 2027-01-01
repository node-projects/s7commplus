// Port of Internal/S7CommPlusProtocolRequests.cs. LGPL-3.0-or-later.
import type { IS7CommPlusProtocolSession } from './protocol-session.js';
import { Ids } from '../constants.js';
import { ExploreRequest } from '../core/explore-request.js';
import { ExploreResponse } from '../core/explore-response.js';
import { GetVariableRequest, GetVarSubstreamedRequest, SetVariableRequest, type IS7pRequest } from '../core/basic-requests.js';
import { GetVariableResponse } from '../core/get-variable-response.js';
import { GetVarSubstreamedResponse } from '../core/get-var-substreamed-response.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { CreateObjectResponse } from '../core/create-object-response.js';
import { SetVariableResponse } from '../core/set-variable-response.js';
import { S7CommPlusProtocolConstants } from './protocol-constants.js';
import { SetMultiVariablesRequest } from '../core/multi-variable-requests.js';
import { SetMultiVariablesResponse } from '../core/multi-variable-responses.js';
import { ValueInt } from '../core/primitive-values.js';
import type { PValue } from '../core/p-value.js';
import type { Notification } from '../core/notification.js';
import { S7Consts } from '../net/errors.js';
import { requireClrReference } from './clr-reference.js';

const invalidPdu = S7Consts.errIsoInvalidPDU, invalidPdu8 = S7Consts.errIsoInvalidPDU8, invalidParams = S7Consts.errCliInvalidParams;
export class S7CommPlusProtocolRequests {
  constructor(private readonly session: IS7CommPlusProtocolSession, private readonly checkExploreReturnValue = true) {}
  explore(relationId: number, attributes: Iterable<number> | null, exploreChildsRecursive = 1, exploreParents = 0): Promise<{ result: number; response: ExploreResponse | null }> {
    const request = new ExploreRequest(2);
    request.exploreId = relationId; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = exploreChildsRecursive; request.exploreParents = exploreParents;
    if (attributes !== null) request.addressList.push(...attributes);
    return this.sendExplore(request);
  }
  async sendExplore(request: ExploreRequest): Promise<{ result: number; response: ExploreResponse | null }> {
    const result = await this.sendAndReceive(request);
    if (result !== 0) return { result, response: null };
    const response = ExploreResponse.deserializeFromPdu(requireClrReference(this.session).receivedPdu, request.withIntegrityId);
    const checked = requireClrReference(this.session).checkResponse(request, response);
    if (checked !== 0) return { result: checked, response };
    return { result: !this.checkExploreReturnValue || requireClrReference(response).returnValue === 0n ? 0 : S7Consts.errCliFunctionRefused, response };
  }
  async getVarSubstreamed(objectId: number, address: number): Promise<{ result: number; value: PValue | null }> {
    const request = new GetVarSubstreamedRequest(2);
    request.inObjectId = objectId; request.sessionId = requireClrReference(this.session).sessionId; request.address = address;
    const result = await this.sendAndReceive(request);
    if (result !== 0) return { result, value: null };
    const response = GetVarSubstreamedResponse.deserializeFromPdu(requireClrReference(this.session).receivedPdu);
    if (response === null) return { result: invalidPdu8, value: null };
    const checked = requireClrReference(this.session).checkResponse(request, response);
    if (checked !== 0) return { result: checked, value: null };
    if (response.returnValue !== 0n) return { result: S7Consts.errCliFunctionRefused, value: null };
    return { result: response.value === null ? invalidPdu8 : 0, value: response.value };
  }
  async getVariable(objectId: number, address: number): Promise<{ result: number; value: PValue | null }> {
    const request = new GetVariableRequest(2);
    request.inObjectId = objectId; request.sessionId = requireClrReference(this.session).sessionId; request.address = address;
    const result = await this.sendAndReceive(request);
    if (result !== 0) return { result, value: null };
    const response = GetVariableResponse.deserializeFromPdu(requireClrReference(this.session).receivedPdu);
    if (response === null || response.returnValue !== 0n || response.value === null) return { result: invalidPdu8, value: null };
    return { result: 0, value: response.value };
  }
  async createObject(request: CreateObjectRequest): Promise<{ result: number; response: CreateObjectResponse | null }> {
    const result = await this.sendAndReceive(request);
    if (result !== 0) return { result, response: null };
    const response = CreateObjectResponse.deserializeFromPdu(requireClrReference(this.session).receivedPdu);
    return { result: response === null ? invalidPdu : 0, response };
  }
  waitNotification(timeoutMilliseconds: number): Promise<{ result: number; notification: Notification | null }>;
  waitNotification(subscriptionObjectId: number, timeoutMilliseconds: number): Promise<{ result: number; notification: Notification | null }>;
  async waitNotification(first: number, second?: number): Promise<{ result: number; notification: Notification | null }> {
    const { result, notification } = await requireClrReference(this.session).waitForNotification(second === undefined ? 0 : first, second ?? first);
    return { result: result !== 0 ? result : notification === null ? invalidPdu : 0, notification };
  }
  async setSubscriptionCreditLimit(subscriptionObjectId: number, limit: number): Promise<number> {
    if (subscriptionObjectId === 0) return invalidParams;
    const request = new SetVariableRequest(2);
    request.transportFlags = 0x74; request.inObjectId = subscriptionObjectId;
    request.address = Ids.SubscriptionCreditLimit; request.value = new ValueInt(limit);
    return requireClrReference(this.session).sendFunction(request);
  }
  async setVariable(objectId: number, address: number, value: PValue | null): Promise<number> {
    if (objectId === 0 || value === null) return invalidParams;
    const request = new SetVariableRequest(2);
    request.transportFlags = 0x74; request.inObjectId = objectId; request.address = address; request.value = value;
    return requireClrReference(this.session).sendFunction(request);
  }
  async setVariableAcknowledged(objectId: number, address: number, value: PValue | null): Promise<number> {
    if (objectId === 0 || value === null) return invalidParams;
    const request = new SetVariableRequest(2);
    request.transportFlags = S7CommPlusProtocolConstants.requestWithResponseTransportFlags;
    request.inObjectId = objectId; request.address = address; request.value = value;
    const result = await this.sendAndReceive(request);
    if (result !== 0) return result;
    const response = SetVariableResponse.deserializeFromPdu(requireClrReference(this.session).receivedPdu);
    if (response === null) return invalidPdu;
    const checked = requireClrReference(this.session).checkResponse(request, response);
    return checked !== 0 ? checked : response.returnValue !== 0n ? S7Consts.errCliFunctionRefused : 0;
  }
  async setMultiVariablesRaw(inObjectId: number, addressFields: Iterable<number> | null, values: Iterable<PValue> | null): Promise<number> {
    if (addressFields === null || values === null) return invalidParams;
    const request = new SetMultiVariablesRequest(2);
    request.inObjectId = inObjectId; request.useRawAddressList = true;
    request.addressList.push(...addressFields); request.valueList.push(...values);
    if (request.valueList.length === 0) return invalidParams;
    const result = await this.sendAndReceive(request);
    if (result !== 0) return result;
    const response = SetMultiVariablesResponse.deserializeFromPdu(requireClrReference(this.session).receivedPdu);
    if (response === null) return invalidPdu;
    const checked = requireClrReference(this.session).checkResponse(request, response);
    return checked !== 0 ? checked : response.returnValue !== 0n || [...requireClrReference(response.errorValues).values()].some(value => value !== 0n) ? S7Consts.errCliFunctionRefused : 0;
  }
  private sendAndReceive(request: IS7pRequest): Promise<number> { return requireClrReference(this.session).sendFunctionAndWait(request); }
}
