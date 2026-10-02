// Port of Services/S7CommPlusTisWatchSubscriptionService.cs. LGPL-3.0-or-later.
import { requireClrReference } from '../internal/clr-reference.js';
import { emptyByteArray } from '../internal/empty-byte-array.js';
import { getClrDictionaryEntry } from '../internal/clr-dictionary-map.js';
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import type { Notification } from '../core/notification.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import { S7CommPlusTisWatchRequest, S7CommPlusTisWatchNotification, S7CommPlusTisResultModel } from '../tis-watch.js';
import { S7CommPlusTisResultParser } from '../internal/tis-result-parser.js';
import { PObject } from '../core/p-object.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { ValueBlob, ValueBlobSparseArray } from '../core/blob-values.js';
import { ValueBool, ValueUSInt, ValueUInt, ValueLInt, ValueInt, ValueUDInt, ValueUDIntArray, ValueWString } from '../core/primitive-values.js';
import { Ids, ProtocolVersion } from '../constants.js';
import { S7CommPlusProtocolConstants, SubscriptionFunctionClass, SubscriptionRouteMode } from '../internal/protocol-constants.js';
import { S7Consts } from '../net/errors.js';
class TisWatchState { resultModel = new S7CommPlusTisResultModel(); jobObjectId = 0; subscriptionObjectId = 0; subscriptionRefObjectId = 0; pollSequenceNumber = 0; }
export class S7CommPlusTisWatchSubscriptionService {
  private static readonly tisResultReferenceId = 9;
  private static readonly tisNotificationCreditReferenceId = 10;
  private static readonly tisEnabledActualReferenceId = 11;
  private readonly requests: S7CommPlusProtocolRequests;
  private readonly subscriptions = new Map<number, TisWatchState>();
  private lastDiagnosticValue = '';
  get lastDiagnostic(): string { return this.lastDiagnosticValue; }
  constructor(private readonly session: IS7CommPlusProtocolSession) { this.requests = new S7CommPlusProtocolRequests(session); }
  reset(): void { this.subscriptions.clear(); }
  async create(request: S7CommPlusTisWatchRequest | null): Promise<{ result: number; subscriptionObjectId: number }> {
    const failed = (result: number) => ({ result, subscriptionObjectId: 0 });
    if (!request) return failed(S7Consts.errCliInvalidParams);
    request.lastLifecycleStage = 'create TIS watch job'; this.lastDiagnosticValue = '';
    const state = new TisWatchState();
    state.resultModel = request.resultModel?.clone() ?? new S7CommPlusTisResultModel();
    const job = new PObject(Ids.GetNewRIDOnServer, Ids.TisWatchJob_Class_Rid);
    job.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(request.jobName));
    job.addAttribute(Ids.AbstractTisJob_Request, new ValueBlob(0, request.requestBlob));
    job.addAttribute(Ids.AbstractTisJob_Trigger, new ValueBlob(0, request.triggerBlob));
    job.addAttribute(Ids.AbstractTisJob_ModifyingJob, new ValueBool(false));
    const create = new CreateObjectRequest(ProtocolVersion.V2, 0, true);
    create.transportFlags = S7CommPlusProtocolConstants.requestWithResponseTransportFlags; create.requestId = requireClrReference(this.session).sessionId;
    create.requestValue = new ValueUDInt(0); create.setRequestObject(job);
    const created = await this.requests.createObject(create);
    if (created.result !== 0) { await requireClrReference(this.session).disconnectTransport(); return failed(created.result); }
    const response = requireClrReference(created.response);
    if (response.returnValue !== 0n || !requireClrReference(response.objectIds).length) {
      return failed(S7Consts.errCliInvalidParams);
    }
    state.jobObjectId = response.objectIds![0]; request.lastLifecycleStage = 'create TIS watch subscription';
    let result = await this.createSubscription(request.jobName, state);
    if (result !== 0) { await this.cleanupAfterFailedCreate(state); return failed(result); }
    request.lastLifecycleStage = 'enable TIS watch job and add notification credit';
    result = await this.requests.setMultiVariablesRaw(0, [0, state.jobObjectId, 1, Ids.AbstractTisJob_TisJobEnabledConf,
      0, state.subscriptionRefObjectId, 1, Ids.TisSubscriptionRef_IncrementNotificationCredit], [new ValueBool(true), new ValueUSInt(1)]);
    if (result !== 0) { await this.cleanupAfterFailedCreate(state); return failed(result); }
    request.lastLifecycleStage = 'started'; this.subscriptions.set(state.subscriptionObjectId, state);
    return { result: 0, subscriptionObjectId: state.subscriptionObjectId };
  }
  private async createSubscription(jobName: string | null, state: TisWatchState): Promise<number> {
    const subscription = new PObject(S7CommPlusProtocolConstants.subscriptionRelationIdStart, Ids.ClassSubscription);
    subscription.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Subscription_' + (jobName ?? '')));
    subscription.addAttribute(Ids.SubscriptionFunctionClassId, new ValueUSInt(SubscriptionFunctionClass.Tis));
    subscription.addAttribute(Ids.SubscriptionMissedSendings, new ValueUInt(0));
    subscription.addAttribute(Ids.SubscriptionSubsystemError, new ValueLInt(0n));
    subscription.addAttribute(Ids.SubscriptionRouteMode, new ValueUSInt(SubscriptionRouteMode.Tis));
    subscription.addAttribute(Ids.SubscriptionActive, new ValueBool(true));
    subscription.addAttribute(Ids.SubscriptionReferenceList, this.createSubscriptionReferenceList(state));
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
  private createSubscriptionReferenceList(state: TisWatchState): ValueUDIntArray {
    const values = [
      0x80010000, 0, 3,
      0x80120001, S7CommPlusTisWatchSubscriptionService.tisResultReferenceId, requireClrReference(this.session).sessionId, state.jobObjectId, 0, Ids.AbstractTisJob_Result,
      0x80120001, S7CommPlusTisWatchSubscriptionService.tisNotificationCreditReferenceId, requireClrReference(this.session).sessionId, state.jobObjectId, 0, Ids.AbstractTisJob_NotificationCredit,
      0x80120001, S7CommPlusTisWatchSubscriptionService.tisEnabledActualReferenceId, requireClrReference(this.session).sessionId, state.jobObjectId, 0, Ids.AbstractTisJob_TisJobEnabledActual,
    ];
    return new ValueUDIntArray(values, S7CommPlusProtocolConstants.valueAddressArrayFlag);
  }
  async waitForNotifications(id: number, timeout: number): Promise<{ result: number; notifications: S7CommPlusTisWatchNotification[] }> {
    const notifications: S7CommPlusTisWatchNotification[] = [], state = this.subscriptions.get(id);
    if (!state) return { result: S7Consts.errCliInvalidParams, notifications };
    this.lastDiagnosticValue = `waiting for TIS notification timeout=${timeout}ms`;
    const { result, notification } = await this.requests.waitNotification(id, timeout);
    this.lastDiagnosticValue = `WaitNotification returned ${result}`;
    if (result !== 0) {
      const polled = await this.tryPollResultBuffer(state);
      if (polled) {
        notifications.push(polled);
        if (state.subscriptionRefObjectId !== 0) await this.requests.setVariable(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1));
        return { result: 0, notifications };
      }
      return { result, notifications };
    }
    notifications.push(this.convertNotification(notification!, state));
    return { result: await this.requests.setVariable(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1)), notifications };
  }
  private async tryPollResultBuffer(state: TisWatchState): Promise<S7CommPlusTisWatchNotification | null> {
    if (state.jobObjectId === 0) { this.lastDiagnosticValue = 'poll skipped: no TIS job RID'; return null; }
    const attribute = Ids.AbstractTisJob_Result;
    this.lastDiagnosticValue = `polling result buffer with GetVariable(job=${state.jobObjectId}, aid=${attribute})`;
    let reply = await this.requests.getVariable(state.jobObjectId, attribute);
    if (reply.result !== 0) {
      this.lastDiagnosticValue = `GetVariable(job=${state.jobObjectId}, aid=${attribute}) failed with ${reply.result}`;
      reply = await this.requests.getVarSubstreamed(state.jobObjectId, attribute);
    }
    if (reply.result !== 0) { this.lastDiagnosticValue += `; GetVarSubstreamed fallback failed with ${reply.result}`; return null; }
    const raw = S7CommPlusTisWatchSubscriptionService.extractBlob(reply.value);
    if (!raw.length) { this.lastDiagnosticValue = `poll returned ${reply.value?.constructor.name ?? '<null>'} with empty result blob`; return null; }
    this.lastDiagnosticValue = `poll returned ${raw.length} result bytes`;
    state.pollSequenceNumber = (state.pollSequenceNumber + 1) >>> 0;
    return new S7CommPlusTisWatchNotification(BigInt(Date.now()) * 10000n + 621355968000000000n, state.pollSequenceNumber, 0, null, null, raw, S7CommPlusTisResultParser.parse(raw, state.resultModel));
  }
  private convertNotification(notification: Notification, state: TisWatchState): S7CommPlusTisWatchNotification {
    const enabledValue = requireClrReference(requireClrReference(notification).values).get(S7CommPlusTisWatchSubscriptionService.tisEnabledActualReferenceId);
    const creditValue = requireClrReference(notification.values).get(S7CommPlusTisWatchSubscriptionService.tisNotificationCreditReferenceId);
    const resultValue = requireClrReference(notification.values).get(S7CommPlusTisWatchSubscriptionService.tisResultReferenceId);
    const rawResult = S7CommPlusTisWatchSubscriptionService.extractBlob(resultValue);
    const watchPoints = S7CommPlusTisResultParser.parse(rawResult, state.resultModel);
    return new S7CommPlusTisWatchNotification(notification.add1Timestamp, notification.notificationSequenceNumber,
      notification.notificationCreditTick, S7CommPlusTisWatchSubscriptionService.extractBool(enabledValue),
      S7CommPlusTisWatchSubscriptionService.extractByte(creditValue), rawResult, watchPoints);
  }
  private async cleanupAfterFailedCreate(state: TisWatchState): Promise<void> {
    if (state.subscriptionObjectId !== 0) {
      await requireClrReference(this.session).deleteObject(state.subscriptionObjectId); state.subscriptionObjectId = 0; state.subscriptionRefObjectId = 0;
    }
    if (state.jobObjectId !== 0) { await requireClrReference(this.session).deleteObject(state.jobObjectId); state.jobObjectId = 0; }
  }
  async delete(id: number): Promise<number> {
    let result = 0;
    const state = this.subscriptions.get(id); if (!state) return 0;
    this.subscriptions.delete(id);
    if (state.subscriptionObjectId !== 0) {
      await this.requests.setVariable(state.subscriptionObjectId, Ids.SubscriptionDisabled, new ValueUSInt(1));
      const deleted = await requireClrReference(this.session).deleteObject(state.subscriptionObjectId); if (result === 0) result = deleted;
      state.subscriptionObjectId = 0; state.subscriptionRefObjectId = 0;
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
    if (value instanceof ValueBlobSparseArray) {
      const sparse = requireClrReference(value.getValue());
      for (const key of [...sparse.keys()].sort((a, b) => a - b)) {
        const data = getClrDictionaryEntry(sparse, key).value;
        if (data !== null && data.length > 0) return data;
      }
    }
    return emptyByteArray;
  }
}
