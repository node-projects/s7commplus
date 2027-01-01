import { ValueTimestamp } from '../core/time-values.js';
import { createHash } from 'node:crypto';
import { S7CommPlusInstalledTrace, S7CommPlusStoredTraceMeasurement, S7CommPlusTraceReference, S7CommPlusTraceState } from '../trace-models.js';
import { S7CommPlusTisTraceResultStatus } from '../tis-trace.js';
import { isNullOrWhiteSpace } from '../internal/string-compatibility.js';
import { requireClrArgument } from '../internal/clr-reference.js';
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
class TraceState { jobObjectId = 0; subscriptionObjectId = 0; subscriptionRefObjectId = 0; pollSequenceNumber = 0; lastPolledDataHash: Buffer | null = null; }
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
  async create(request: S7CommPlusTisTraceRequest | null): Promise<{ result: number; jobObjectId: number; subscriptionObjectId: number }> {
    const failed = (result: number) => ({ result, jobObjectId: 0, subscriptionObjectId: 0 });
    if (!request) return failed(S7Consts.errCliInvalidParams);
    this.lastDiagnosticValue = ''; request.lastLifecycleStage = 'create TIS trace job';
    const state = new TraceState(), job = new PObject(Ids.GetNewRIDOnServer, Ids.TisTraceJob_Class_Rid);
    job.classFlags = 0x20;
    job.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(request.jobName));
    job.addAttribute(Ids.AbstractTisJob_Request, new ValueBlob(0, request.requestBlob));
    job.addAttribute(Ids.AbstractTisJob_Trigger, new ValueBlob(0, request.triggerBlob));
    job.addAttribute(Ids.AbstractTisJob_LargeBufferMemorySize, new ValueUDInt(request.largeBufferSizeUsed));
    job.addAttribute(Ids.TisTraceJob_Interpretation, new ValueBlob(0, request.interpretationBlob));
    if (request.clientData !== null) job.addAttribute(Ids.TisTraceJob_ClientData, new ValueBlob(0, request.clientData));
    if (!request.useContinuingJob) job.addAttribute(Ids.AbstractTisJob_ContinuingJob, new ValueBool(false));
    const create = new CreateObjectRequest(ProtocolVersion.V2, 0, true);
    create.transportFlags = S7CommPlusProtocolConstants.createObjectTransportFlags; create.requestId = Ids.NativeObjects_theTisSubsystem_Rid;
    create.requestValue = new ValueUDInt(0); create.setRequestObject(job);
    const created = await this.requests.createObject(create);
    if (created.result !== 0) { await requireClrReference(this.session).disconnectTransport(); return failed(created.result); }
    const response = requireClrReference(created.response);
    if (response.returnValue !== 0n || !requireClrReference(response.objectIds).length) {
      this.lastDiagnosticValue = `Create TIS trace job rejected: return=0x${response.returnValue.toString(16).toUpperCase().padStart(16, '0')}, objectIds=${requireClrReference(response.objectIds).length}`;
      request.lastLifecycleStage = this.lastDiagnostic;
      if (response.objectIds!.length) {
        state.jobObjectId = response.objectIds![0]; const cleanupResult = await this.cleanup(state);
        if (cleanupResult !== 0) { this.lastDiagnosticValue += `; cleanup failed with ${cleanupResult}; the partial PLC trace job may remain installed`; request.lastLifecycleStage = this.lastDiagnostic; }
      }
      return failed(S7Consts.errCliInvalidParams);
    }
    state.jobObjectId = response.objectIds![0]; request.lastLifecycleStage = 'create TIS trace subscription';
    let result = await this.createSubscription(request.jobName, state);
    if (result !== 0) return failed(await this.failCreation(request, state, result));
    request.lastLifecycleStage = 'add TIS trace notification credit';
    result = await this.requests.setVariableAcknowledged(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1));
    if (result !== 0) return failed(await this.failCreation(request, state, result));
    if (request.activateOnCreate) {
      request.lastLifecycleStage = 'activate TIS trace job';
      result = await this.requests.setVariableAcknowledged(state.jobObjectId, Ids.AbstractTisJob_TisJobEnabledConf, new ValueBool(true));
      if (result !== 0) return failed(await this.failCreation(request, state, result));
    }
    request.lastLifecycleStage = request.activateOnCreate ? 'started' : 'installed inactive';
    this.subscriptions.set(state.subscriptionObjectId, state);
    return { result: 0, jobObjectId: state.jobObjectId, subscriptionObjectId: state.subscriptionObjectId };
  }
  private async failCreation(request: S7CommPlusTisTraceRequest, state: TraceState, failure: number): Promise<number> {
    const failedStage = request.lastLifecycleStage, job = state.jobObjectId, cleanupResult = await this.cleanup(state);
    this.lastDiagnosticValue = `${failedStage} failed with ${failure}`;
    if (cleanupResult !== 0) this.lastDiagnosticValue += `; cleanup of partial trace job 0x${S7CommPlusTisTraceSubscriptionService.hex(job)} failed with ${cleanupResult}; the PLC object may remain installed`;
    else if (job !== 0) this.lastDiagnosticValue += `; partial trace job 0x${S7CommPlusTisTraceSubscriptionService.hex(job)} was removed`;
    request.lastLifecycleStage = this.lastDiagnostic; return failure;
  }
  async attach(jobObjectId: number, jobName: string | null): Promise<{ result: number; subscriptionObjectId: number }> {
    const failed = (result: number) => ({ result, subscriptionObjectId: 0 });
    if (jobObjectId === 0) return failed(S7Consts.errCliInvalidParams);
    this.lastDiagnosticValue = 'create TIS trace subscription for existing job';
    const state = new TraceState(); state.jobObjectId = jobObjectId;
    let result = await this.createSubscription(isNullOrWhiteSpace(jobName) ? `Trace_${S7CommPlusTisTraceSubscriptionService.hex(jobObjectId)}` : jobName, state);
    if (result !== 0) { await this.cleanupSubscription(state); return failed(result); }
    result = await this.requests.setVariableAcknowledged(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1));
    if (result !== 0) { await this.cleanupSubscription(state); return failed(result); }
    this.subscriptions.set(state.subscriptionObjectId, state); this.lastDiagnosticValue = 'attached';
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
    const create = new CreateObjectRequest(ProtocolVersion.V2, 0, true); create.transportFlags = S7CommPlusProtocolConstants.createObjectTransportFlags;
    create.requestId = requireClrReference(this.session).sessionId2; create.requestValue = new ValueUDInt(0); create.setRequestObject(subscription);
    const { result, response } = await this.requests.createObject(create);
    if (result !== 0) { await requireClrReference(this.session).disconnectTransport(); return result; }
    state.subscriptionObjectId = requireClrReference(requireClrReference(response).objectIds)[0] ?? 0; state.subscriptionRefObjectId = response!.objectIds![1] ?? 0;
    if (response!.returnValue !== 0n || state.subscriptionObjectId === 0) return S7Consts.errCliInvalidParams;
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
        notifications.push(polled);
        return { result: await this.requests.setVariableAcknowledged(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1)), notifications };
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
    return { result: await this.requests.setVariableAcknowledged(state.subscriptionRefObjectId, Ids.TisSubscriptionRef_IncrementNotificationCredit, new ValueUSInt(1)), notifications };
  }
  private async tryPoll(state: TraceState): Promise<S7CommPlusTisTraceNotification | null> {
    const raw = await this.readBlob(state.jobObjectId, Ids.AbstractTisJob_Result), large = await this.readBlob(state.jobObjectId, Ids.TisTraceJob_LargeBuffer);
    if (!S7CommPlusTisTraceResultStatus.isCompleted(raw)) return null;
    const lengths = Buffer.alloc(8); lengths.writeInt32LE(raw.length, 0); lengths.writeInt32LE(large.length, 4);
    const hash = createHash('sha256').update(lengths.subarray(0, 4)).update(raw).update(lengths.subarray(4)).update(large).digest();
    if (state.lastPolledDataHash?.equals(hash)) return null;
    state.lastPolledDataHash = hash;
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
    this.subscriptions.delete(id); return this.cleanupSubscription(state);
  }
  async deleteJob(id: number): Promise<number> { return id === 0 ? S7Consts.errCliInvalidParams : requireClrReference(this.session).deleteObject(id); }
  async deleteStoredMeasurement(id: number): Promise<number> { return id === 0 ? S7Consts.errCliInvalidParams : requireClrReference(this.session).deleteObject(id); }
  async setEnabled(id: number, enabled: boolean): Promise<number> { return id === 0 ? S7Consts.errCliInvalidParams : this.requests.setVariableAcknowledged(id, Ids.AbstractTisJob_TisJobEnabledConf, new ValueBool(enabled)); }
  private async cleanup(state: TraceState): Promise<number> {
    let result = await this.cleanupSubscription(state);
    if (state.jobObjectId !== 0) {
      const deleted = await requireClrReference(this.session).deleteObject(state.jobObjectId); if (result === 0) result = deleted; state.jobObjectId = 0;
    }
    return result;
  }
  private async cleanupSubscription(state: TraceState): Promise<number> {
    let result = 0;
    if (state.subscriptionObjectId !== 0) {
      result = await this.requests.setVariableAcknowledged(state.subscriptionObjectId, Ids.SubscriptionDisabled, new ValueUSInt(1));
      const deleted = await requireClrReference(this.session).deleteObject(state.subscriptionObjectId); if (result === 0) result = deleted;
      state.subscriptionObjectId = 0; state.subscriptionRefObjectId = 0;
    }
    return result;
  }
  private static extractBool(value: unknown): boolean | null { return value instanceof ValueBool ? value.getValue() : null; }
  private static extractByte(value: unknown): number | null { return value instanceof ValueUSInt ? value.getValue() : null; }
  static extractBlob(value: unknown): Buffer {
    if (value instanceof ValueBlob) return value.getValue() ?? emptyByteArray;
    if (value instanceof ValueBlobSparseArray) {
      const combined = Buffer.concat([...requireClrReference(value.getValue()).keys()].sort((a, b) => a - b)
        .map(key => getClrDictionaryEntry(requireClrReference(value.getValue()), key).value ?? emptyByteArray));
      return combined.length === 0 ? emptyByteArray : combined;
    }
    return emptyByteArray;
  }
  private static hex(id: number): string { return id.toString(16).toUpperCase().padStart(8, '0'); }
  private static *flatten(objects: Iterable<PObject> | null): Generator<PObject> {
    for (const object of objects ?? []) { yield object; yield* this.flatten(object.getObjects()); }
  }
  static isTraceJob(object: PObject | null): boolean {
    return object !== null && (object.classId === Ids.TisTraceJob_Class_Rid || object.classId === Ids.TisContinuingJob_Class_Rid
      || object.attributes.has(Ids.AbstractTisJob_Request) && object.attributes.has(Ids.AbstractTisJob_Trigger) && object.attributes.has(Ids.TisTraceJob_Interpretation));
  }
  private static getString(object: PObject, id: number): string | null { const value = object.attributes.get(id); return value instanceof ValueWString ? value.getValue() : null; }
  private static getBool(object: PObject, id: number): boolean | null { return this.extractBool(object.attributes.get(id)); }
  private static getUInt32(object: PObject, id: number): number | null { const value = object.attributes.get(id); return value instanceof ValueUDInt ? value.getValue() : null; }
  private static getBlob(object: PObject, id: number): Buffer { return this.extractBlob(object.attributes.get(id)); }
  private static getTimestamp(object: PObject, id: number): bigint | null {
    const value = object.attributes.get(id); if (!(value instanceof ValueTimestamp)) return null;
    const ticks = value.getValue() / 100n + 621355968000000000n;
    return ticks <= 3155378975999999999n ? ticks : null;
  }
  private static createExternalPersistentId(name: string, createdAt: bigint | null, ...blobs: Buffer[]): string {
    const ticks = Buffer.alloc(8); ticks.writeBigInt64LE(createdAt ?? 0n);
    const hash = createHash('sha256').update(Buffer.from(name, 'utf8')).update(ticks);
    for (const blob of blobs) { const size = Buffer.alloc(4); size.writeInt32LE(blob.length); hash.update(size).update(blob); }
    return 'external:' + hash.digest('hex').toUpperCase();
  }
  static convertInstalledTrace(object: PObject, resultDataIncluded: boolean): S7CommPlusInstalledTrace {
    const text = this.getString(object, Ids.ObjectVariableTypeName), name = isNullOrWhiteSpace(text) ? `Trace_${this.hex(object.relationId)}` : text!;
    const created = this.getTimestamp(object, Ids.AbstractTisJob_CreationTimestamp), request = this.getBlob(object, Ids.AbstractTisJob_Request),
      trigger = this.getBlob(object, Ids.AbstractTisJob_Trigger), interpretation = this.getBlob(object, Ids.TisTraceJob_Interpretation), client = this.getBlob(object, Ids.TisTraceJob_ClientData),
      enabled = this.getBool(object, Ids.AbstractTisJob_TisJobEnabledActual) ?? this.getBool(object, Ids.AbstractTisJob_TisJobEnabledConf),
      result = this.getBlob(object, Ids.AbstractTisJob_Result), large = this.getBlob(object, Ids.TisTraceJob_LargeBuffer);
    const state = !resultDataIncluded ? enabled === false ? S7CommPlusTraceState.Inactive : S7CommPlusTraceState.Unknown
      : S7CommPlusTisTraceResultStatus.isCompleted(result) ? S7CommPlusTraceState.Completed : enabled === false ? S7CommPlusTraceState.Inactive
      : enabled === true ? S7CommPlusTraceState.WaitingForTrigger : S7CommPlusTraceState.Unknown;
    return new S7CommPlusInstalledTrace(new S7CommPlusTraceReference(this.createExternalPersistentId(name, created, request, trigger, interpretation, client), name, object.relationId, created),
      state, request, trigger, interpretation, result, large, client, enabled, resultDataIncluded, this.getUInt32(object, Ids.AbstractTisJob_LargeBufferMemorySize),
      object.classId, object.classFlags, object.attributeId, this.getBool(object, Ids.AbstractTisJob_ContinuingJob));
  }
  static convertStoredMeasurement(object: PObject): S7CommPlusStoredTraceMeasurement {
    requireClrArgument(object, 'obj');
    return new S7CommPlusStoredTraceMeasurement(object.relationId, this.getString(object, Ids.ObjectVariableTypeName), this.getTimestamp(object, Ids.TisMeasurement_ActivationTime),
      this.getTimestamp(object, Ids.TisMeasurement_SavingTime), this.getUInt32(object, Ids.TisMeasurement_SequenceNumber), this.getUInt32(object, Ids.TisMeasurement_LargeBufferMemorySize),
      this.getBlob(object, Ids.TisMeasurement_Request), this.getBlob(object, Ids.TisMeasurement_Trigger), this.getBlob(object, Ids.TisMeasurement_Interpretation),
      this.getBlob(object, Ids.TisMeasurement_Result), this.getBlob(object, Ids.TisMeasurement_LargeBuffer));
  }
  async getInstalledTraces(includeResultData: boolean): Promise<{ result: number; traces: S7CommPlusInstalledTrace[] }> {
    const traces: S7CommPlusInstalledTrace[] = [], attributes: number[] = [Ids.ObjectVariableTypeName, Ids.AbstractTisJob_TisJobEnabledConf, Ids.AbstractTisJob_TisJobEnabledActual,
      Ids.AbstractTisJob_ContinuingJob, Ids.AbstractTisJob_CreationTimestamp, Ids.AbstractTisJob_ModifyingJob, Ids.AbstractTisJob_LargeBufferMemorySize,
      Ids.AbstractTisJob_Request, Ids.AbstractTisJob_Trigger, Ids.TisTraceJob_ClientData, Ids.TisTraceJob_Interpretation];
    if (includeResultData) attributes.push(Ids.AbstractTisJob_Result, Ids.TisTraceJob_LargeBuffer);
    const { result, response } = await this.requests.explore(Ids.NativeObjects_theTisSubsystem_Rid, attributes);
    if (result !== 0) return { result, traces };
    if (response?.returnValue !== 0n) return { result: S7Consts.errCliFunctionRefused, traces };
    const objects = [...S7CommPlusTisTraceSubscriptionService.flatten(response.objects)], jobs = objects.filter(S7CommPlusTisTraceSubscriptionService.isTraceJob);
    this.lastDiagnosticValue = `explored TIS subsystem ${Ids.NativeObjects_theTisSubsystem_Rid}: ${objects.length} objects, ${jobs.length} trace jobs`;
    for (const object of jobs) traces.push(S7CommPlusTisTraceSubscriptionService.convertInstalledTrace(object, includeResultData));
    return { result: 0, traces };
  }
  async getStoredMeasurements(includeResultData: boolean): Promise<{ result: number; measurements: S7CommPlusStoredTraceMeasurement[] }> {
    const measurements: S7CommPlusStoredTraceMeasurement[] = [], attributes: number[] = [Ids.ObjectVariableTypeName, Ids.TisMeasurement_ActivationTime, Ids.TisMeasurement_SavingTime,
      Ids.TisMeasurement_SequenceNumber, Ids.TisMeasurement_LargeBufferMemorySize, Ids.TisMeasurement_Request, Ids.TisMeasurement_Trigger, Ids.TisMeasurement_Interpretation];
    if (includeResultData) attributes.push(Ids.TisMeasurement_Result, Ids.TisMeasurement_LargeBuffer);
    const { result, response } = await this.requests.explore(Ids.NativeObjects_theMeasurementContainer_Rid, attributes, 1);
    if (result !== 0) return { result, measurements };
    if (response?.returnValue !== 0n) return { result: S7Consts.errCliFunctionRefused, measurements };
    const objects = [...S7CommPlusTisTraceSubscriptionService.flatten(response.objects)], stored = objects.filter(object => object.classId === Ids.TisMeasurement_Class_Rid);
    this.lastDiagnosticValue = `explored measurement container ${Ids.NativeObjects_theMeasurementContainer_Rid}: ${objects.length} objects, ${stored.length} stored trace measurements`;
    for (const object of stored) measurements.push(S7CommPlusTisTraceSubscriptionService.convertStoredMeasurement(object));
    return { result: 0, measurements };
  }
}
