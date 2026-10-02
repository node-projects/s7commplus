// Port of Services/S7CommPlusTisTraceSubscriptionService.cs. LGPL-3.0-or-later.
import { requireClrReference } from '../internal/clr-reference.js';
import { emptyByteArray } from '../internal/empty-byte-array.js';
import { getClrDictionaryEntry } from '../internal/clr-dictionary-map.js';
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import { S7CommPlusTisTraceRequest, S7CommPlusTisTraceNotification } from '../tis-trace.js';
import { PObject } from '../core/p-object.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { ValueBlob, ValueBlobSparseArray } from '../core/blob-values.js';
import { ValueBool, ValueUSInt, ValueUInt, ValueLInt, ValueInt, ValueUDInt, ValueUDIntArray, ValueWString } from '../core/primitive-values.js';
import { Ids, ProtocolVersion } from '../constants.js';
import { S7CommPlusProtocolConstants, SubscriptionFunctionClass, SubscriptionRouteMode } from '../internal/protocol-constants.js';
import { S7Consts } from '../net/errors.js';
class TraceState { jobObjectId = 0; subscriptionObjectId = 0; subscriptionRefObjectId = 0; pollSequenceNumber = 0; }
export class S7CommPlusTisTraceSubscriptionService {
  private static readonly tisResultReferenceId = 9;
  private static readonly tisNotificationCreditReferenceId = 10;
  private static readonly tisEnabledActualReferenceId = 11;
  private readonly requests: S7CommPlusProtocolRequests;
  private readonly subscriptions = new Map<number, TraceState>();
  private lastDiagnosticValue = '';
  get lastDiagnostic(): string { return this.lastDiagnosticValue; }
  constructor(private readonly session: IS7CommPlusProtocolSession) { this.requests = new S7CommPlusProtocolRequests(session); }
  reset(): void { this.subscriptions.clear(); }
  async create(request: S7CommPlusTisTraceRequest | null): Promise<{ result: number; subscriptionObjectId: number }> {
    const failed = (result: number) => ({ result, subscriptionObjectId: 0 });
    if (!request) return failed(S7Consts.errCliInvalidParams);
    this.lastDiagnosticValue = ''; request.lastLifecycleStage = 'create TIS trace job';
    const state = new TraceState(), job = new PObject(Ids.GetNewRIDOnServer, request.useContinuingJob ? Ids.TisContinuingJob_Class_Rid : Ids.TisTraceJob_Class_Rid);
    job.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(request.jobName));
    if (!request.useContinuingJob) job.addAttribute(Ids.TisTraceJob_Interpretation, new ValueBlob(0, request.interpretationBlob));
    job.addAttribute(Ids.AbstractTisJob_LargeBufferMemorySize, new ValueUDInt(request.largeBufferSizeUsed));
    if (request.clientData !== null) job.addAttribute(Ids.TisTraceJob_ClientData, new ValueBlob(0, request.clientData));
    job.addAttribute(Ids.AbstractTisJob_Request, new ValueBlob(0, request.requestBlob));
    job.addAttribute(Ids.AbstractTisJob_Trigger, new ValueBlob(0, request.triggerBlob));
    job.addAttribute(Ids.AbstractTisJob_ModifyingJob, new ValueBool(true));
    const create = new CreateObjectRequest(ProtocolVersion.V2, 0, true);
    create.transportFlags = S7CommPlusProtocolConstants.requestWithResponseTransportFlags; create.requestId = request.useContinuingJob ? 7 : requireClrReference(this.session).sessionId;
    create.requestValue = new ValueUDInt(0); create.setRequestObject(job);
    const created = await this.requests.createObject(create);
    if (created.result !== 0) { await requireClrReference(this.session).disconnectTransport(); return failed(created.result); }
    const response = requireClrReference(created.response);
    if (response.returnValue !== 0n || !requireClrReference(response.objectIds).length) {
      this.lastDiagnosticValue = `Create TIS trace job rejected: return=0x${response.returnValue.toString(16).toUpperCase().padStart(16, '0')}, objectIds=${requireClrReference(response.objectIds).length}`;
      request.lastLifecycleStage = this.lastDiagnostic;
      if (response.objectIds!.length) { state.jobObjectId = response.objectIds![0]; await this.cleanup(state); }
      return failed(S7Consts.errCliInvalidParams);
    }
    state.jobObjectId = response.objectIds![0]; request.lastLifecycleStage = 'create TIS trace subscription';
    let result = await this.createSubscription(request.jobName, state);
    if (result !== 0) { await this.cleanup(state); return failed(result); }
    request.lastLifecycleStage = 'enable TIS trace job and add notification credit';
    result = await this.requests.setMultiVariablesRaw(0, [0, state.jobObjectId, 1, Ids.AbstractTisJob_TisJobEnabledConf,
      0, state.subscriptionRefObjectId, 1, Ids.TisSubscriptionRef_IncrementNotificationCredit], [new ValueBool(true), new ValueUSInt(1)]);
    if (result !== 0) { await this.cleanup(state); return failed(result); }
    request.lastLifecycleStage = 'started'; this.subscriptions.set(state.subscriptionObjectId, state);
    return { result: 0, subscriptionObjectId: state.subscriptionObjectId };
  }
  private async createSubscription(jobName: string | null, state: TraceState): Promise<number> {
    const subscription = new PObject(S7CommPlusProtocolConstants.subscriptionRelationIdStart, Ids.ClassSubscription);
    subscription.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Subscription_' + (jobName ?? '')));
    subscription.addAttribute(Ids.SubscriptionFunctionClassId, new ValueUSInt(SubscriptionFunctionClass.Tis));
    subscription.addAttribute(Ids.SubscriptionMissedSendings, new ValueUInt(0));
    subscription.addAttribute(Ids.SubscriptionSubsystemError, new ValueLInt(0n));
    subscription.addAttribute(Ids.SubscriptionRouteMode, new ValueUSInt(SubscriptionRouteMode.Tis));
    subscription.addAttribute(Ids.SubscriptionActive, new ValueBool(true));
    subscription.addAttribute(Ids.SubscriptionReferenceList, this.createReferenceList(state));
    subscription.addAttribute(Ids.SubscriptionCycleTime, new ValueUDInt(0));
    subscription.addAttribute(Ids.SubscriptionDisabled, new ValueUSInt(0));
    subscription.addAttribute(Ids.SubscriptionCount, new ValueUSInt(0));
    subscription.addAttribute(Ids.SubscriptionCreditLimit, new ValueInt(-1));
    subscription.addAttribute(Ids.SubscriptionTicks, new ValueUInt(S7CommPlusProtocolConstants.subscriptionTicksUnlimited));
    subscription.addAttribute(S7CommPlusProtocolConstants.subscriptionDefaultAttribute1055, new ValueUSInt(0));
    const reference = new PObject(Ids.GetNewRIDOnServer, Ids.TisSubscriptionRef_Class_Rid);
    reference.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('TisSubscriptionRef_' + (jobName ?? '')));
    reference.addAttribute(Ids.SubscriptionReferenceMode, new ValueUSInt(1));
    reference.addAttribute(Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(0));
    reference.addRelation(Ids.TisSubscriptionRef_itsAssumingJob, state.jobObjectId); subscription.addObject(reference);
    const create = new CreateObjectRequest(ProtocolVersion.V2, 0, true); create.transportFlags = S7CommPlusProtocolConstants.requestWithResponseTransportFlags;
    create.requestId = requireClrReference(this.session).sessionId2; create.requestValue = new ValueUDInt(0); create.setRequestObject(subscription);
    const { result, response } = await this.requests.createObject(create);
    if (result !== 0) { await requireClrReference(this.session).disconnectTransport(); return result; }
    if (requireClrReference(response).returnValue !== 0n || !requireClrReference(response!.objectIds).length) return S7Consts.errCliInvalidParams;
    state.subscriptionObjectId = response!.objectIds![0]; state.subscriptionRefObjectId = response!.objectIds!.length > 1 ? response!.objectIds![1] : 0;
    return state.subscriptionRefObjectId === 0 ? S7Consts.errCliInvalidParams : 0;
  }
  private createReferenceList(state: TraceState): ValueUDIntArray {
    return new ValueUDIntArray([
      0x80010000, 0, 3,
      0x80120001, S7CommPlusTisTraceSubscriptionService.tisResultReferenceId, requireClrReference(this.session).sessionId, state.jobObjectId, 0, Ids.AbstractTisJob_Result,
      0x80120001, S7CommPlusTisTraceSubscriptionService.tisNotificationCreditReferenceId, requireClrReference(this.session).sessionId, state.jobObjectId, 0, Ids.AbstractTisJob_NotificationCredit,
      0x80120001, S7CommPlusTisTraceSubscriptionService.tisEnabledActualReferenceId, requireClrReference(this.session).sessionId, state.jobObjectId, 0, Ids.AbstractTisJob_TisJobEnabledActual,
    ], S7CommPlusProtocolConstants.valueAddressArrayFlag);
  }
  async waitForNotifications(id: number, timeout: number): Promise<{ result: number; notifications: S7CommPlusTisTraceNotification[] }> {
    const notifications: S7CommPlusTisTraceNotification[] = [], state = this.subscriptions.get(id);
    if (!state) return { result: S7Consts.errCliInvalidParams, notifications };
    this.lastDiagnosticValue = `waiting for TIS trace notification timeout=${timeout}ms`;
    const { result, notification } = await this.requests.waitNotification(id, timeout);
    if (result !== 0) {
      const polled = await this.tryPoll(state);
      if (polled) {
        notifications.push(polled); await this.requests.setVariable(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1));
        return { result: 0, notifications };
      }
      this.lastDiagnosticValue = `WaitNotification returned ${result}`; return { result, notifications };
    }
    const enabled = requireClrReference(requireClrReference(notification).values).get(S7CommPlusTisTraceSubscriptionService.tisEnabledActualReferenceId);
    const credit = requireClrReference(notification!.values).get(S7CommPlusTisTraceSubscriptionService.tisNotificationCreditReferenceId);
    const rawResult = S7CommPlusTisTraceSubscriptionService.extractBlob(requireClrReference(notification!.values).get(S7CommPlusTisTraceSubscriptionService.tisResultReferenceId));
    const rawLargeBuffer = await this.readBlob(state.jobObjectId, Ids.TisTraceJob_LargeBuffer);
    notifications.push(new S7CommPlusTisTraceNotification(notification!.add1Timestamp, notification!.notificationSequenceNumber,
      notification!.notificationCreditTick, S7CommPlusTisTraceSubscriptionService.extractBool(enabled),
      S7CommPlusTisTraceSubscriptionService.extractByte(credit), rawResult, rawLargeBuffer));
    return { result: await this.requests.setVariable(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1)), notifications };
  }
  private async tryPoll(state: TraceState): Promise<S7CommPlusTisTraceNotification | null> {
    const raw = await this.readBlob(state.jobObjectId, Ids.AbstractTisJob_Result), large = await this.readBlob(state.jobObjectId, Ids.TisTraceJob_LargeBuffer);
    if (!raw.length && !large.length) return null;
    state.pollSequenceNumber = (state.pollSequenceNumber + 1) >>> 0;
    return new S7CommPlusTisTraceNotification(BigInt(Date.now()) * 10000n + 621355968000000000n, state.pollSequenceNumber, 0, null, null, raw, large);
  }
  private async readBlob(objectId: number, attribute: number): Promise<Buffer> {
    let reply = await this.requests.getVariable(objectId, attribute);
    if (reply.result !== 0) reply = await this.requests.getVarSubstreamed(objectId, attribute & 65535);
    if (reply.result !== 0) { this.lastDiagnosticValue = `reading trace attribute ${attribute} failed with ${reply.result}`; return emptyByteArray; }
    return S7CommPlusTisTraceSubscriptionService.extractBlob(reply.value);
  }
  async delete(id: number): Promise<number> {
    const state = this.subscriptions.get(id); if (!state) return 0;
    this.subscriptions.delete(id); return this.cleanup(state);
  }
  private async cleanup(state: TraceState): Promise<number> {
    let result = 0;
    if (state.subscriptionObjectId !== 0) {
      await this.requests.setVariable(state.subscriptionObjectId, Ids.SubscriptionDisabled, new ValueUSInt(1));
      result = await requireClrReference(this.session).deleteObject(state.subscriptionObjectId); state.subscriptionObjectId = 0; state.subscriptionRefObjectId = 0;
    }
    if (state.jobObjectId !== 0) {
      const deleted = await requireClrReference(this.session).deleteObject(state.jobObjectId); if (result === 0) result = deleted; state.jobObjectId = 0;
    }
    return result;
  }
  private static extractBool(value: unknown): boolean | null { return value instanceof ValueBool ? value.getValue() : null; }
  private static extractByte(value: unknown): number | null { return value instanceof ValueUSInt ? value.getValue() : null; }
  private static extractBlob(value: unknown): Buffer {
    if (value instanceof ValueBlob) return value.getValue() ?? emptyByteArray;
    if (value instanceof ValueBlobSparseArray) for (const key of [...requireClrReference(value.getValue()).keys()].sort((a, b) => a - b)) {
      const data = getClrDictionaryEntry(requireClrReference(value.getValue()), key).value;
      if (data !== null && data.length > 0) return data;
    }
    return emptyByteArray;
  }
}
