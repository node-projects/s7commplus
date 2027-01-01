// Port of Services/S7CommPlusTagSubscriptionService.cs. LGPL-3.0-or-later.
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import type { PlcTag } from '../client-api/plc-tag.js';
import { PObject } from '../core/p-object.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { ValueWString, ValueUSInt, ValueUInt, ValueLInt, ValueBool, ValueUDInt, ValueInt, ValueUDIntArray } from '../core/primitive-values.js';
import type { Notification } from '../core/notification.js';
import { Ids } from '../constants.js';
import { S7Consts } from '../net/errors.js';

class TagSubscriptionState {
  subscribedTags = new Map<number, PlcTag>();
  nextCreditLimit = 0;
}
export class S7CommPlusTagSubscriptionService {
  private readonly requests: S7CommPlusProtocolRequests;
  private readonly subscriptions = new Map<number, TagSubscriptionState>();
  private subscriptionChangeCounter = 1;
  private subscriptionRelationId = 0x7fffc001;
  constructor(private readonly session: IS7CommPlusProtocolSession) { this.requests = new S7CommPlusProtocolRequests(session); }
  reset(): void { this.subscriptions.clear(); this.subscriptionChangeCounter = 1; this.subscriptionRelationId = 0x7fffc001; }
  async create(plcTags: PlcTag[], cycleTime: number, initialCreditLimit = 10): Promise<{ result: number; subscriptionObjectId: number; diagnostic?: string }> {
    const state = new TagSubscriptionState(), relationId = this.subscriptionRelationId;
    this.subscriptionRelationId = (relationId + 1) >>> 0;
    const subsobj = new PObject(); subsobj.classId = Ids.ClassSubscription; subsobj.relationId = relationId;
    subsobj.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Subscription_' + relationId));
    subsobj.addAttribute(Ids.SubscriptionFunctionClassId, new ValueUSInt(0));
    subsobj.addAttribute(Ids.SubscriptionMissedSendings, new ValueUInt(0));
    subsobj.addAttribute(Ids.SubscriptionSubsystemError, new ValueLInt(0n));
    subsobj.addAttribute(Ids.SubscriptionRouteMode, new ValueUSInt(0x14));
    subsobj.addAttribute(Ids.SubscriptionActive, new ValueBool(true));
    subsobj.addAttribute(Ids.SubscriptionReferenceList, this.getSubscriptionListArray(plcTags, state.subscribedTags));
    subsobj.addAttribute(Ids.SubscriptionCycleTime, new ValueUDInt(cycleTime));
    subsobj.addAttribute(Ids.SubscriptionDisabled, new ValueUSInt(0));
    subsobj.addAttribute(Ids.SubscriptionCount, new ValueUSInt(0));
    state.nextCreditLimit = initialCreditLimit;
    subsobj.addAttribute(Ids.SubscriptionCreditLimit, new ValueInt(state.nextCreditLimit));
    subsobj.addAttribute(Ids.SubscriptionTicks, new ValueUInt(65535));
    subsobj.addAttribute(1055, new ValueUSInt(0));
    const request = new CreateObjectRequest(2, 0, true);
    request.transportFlags = 0x34; request.requestId = this.session.sessionId2; request.requestValue = new ValueUDInt(0);
    request.setRequestObject(subsobj);
    const { result, response } = await this.requests.createObject(request);
    if (result !== 0) { await this.session.disconnectTransport(); return { result, subscriptionObjectId: 0 }; }
    if (response!.returnValue !== 0n) {
      const code = response!.returnValue.toString(16).toUpperCase().padStart(16, '0');
      return { result: S7Consts.errCliInvalidParams, subscriptionObjectId: 0,
        diagnostic: `PLC rejected a subscription with ${plcTags.length} native items. CreateObject return value 0x${code}.` };
    }
    if (response!.objectIds!.length === 0) throw new RangeError('Missing subscription object ID');
    const subscriptionObjectId = response!.objectIds![0]; this.subscriptions.set(subscriptionObjectId, state);
    return { result, subscriptionObjectId };
  }
  private subscriptionSetCreditLimit(subscriptionObjectId: number, limit: number): Promise<number> {
    return this.requests.setSubscriptionCreditLimit(subscriptionObjectId, limit);
  }
  private getSubscriptionListArray(plcTags: PlcTag[], subscribedTags: Map<number, PlcTag>): ValueUDIntArray {
    const list = [(0x80000000 | (this.subscriptionChangeCounter << 16)) >>> 0, 0, plcTags.length];
    let tagReferenceId = 1;
    for (const tag of plcTags) {
      subscribedTags.set(tagReferenceId, tag);
      list.push((0x80040000 | (1 + tag.address.localIdCount)) >>> 0, tagReferenceId, 0,
        tag.address.accessArea, tag.address.symbolCrc, tag.address.accessSubArea);
      for (let index = 0; index < tag.address.localIdCount; index++) list.push(tag.address.getLocalId(index));
      tagReferenceId++;
    }
    return new ValueUDIntArray(list, 0x20);
  }
  async testWaitForNotifications(untilNumberOfNotifications: number): Promise<number> {
    const subscriptionObjectId = this.subscriptions.keys().next().value ?? 0;
    const state = this.subscriptions.get(subscriptionObjectId);
    if (subscriptionObjectId === 0 || !state) return S7Consts.errCliInvalidParams;
    for (let i = 1; i <= untilNumberOfNotifications; i++) {
      const { result, notification } = await this.requests.waitNotification(subscriptionObjectId, 5000);
      if (result !== 0) return result;
      for (const [id, value] of notification!.values) {
        const tag = state.subscribedTags.get(id); if (!tag) throw new Error('Unknown tag reference ' + id);
        tag.processReadResult(value, 0n);
      }
      if (notification!.notificationCreditTick >= state.nextCreditLimit - 1) {
        state.nextCreditLimit = (state.nextCreditLimit + 5) % 255;
        await this.subscriptionSetCreditLimit(subscriptionObjectId, state.nextCreditLimit);
      }
    }
    return 0;
  }
  async waitForNotifications(subscriptionObjectId: number, waitTimeout: number, creditLimitStep: number): Promise<{ result: number; notifications: Notification[] }> {
    const notifications: Notification[] = [], state = this.subscriptions.get(subscriptionObjectId);
    if (!state) return { result: S7Consts.errCliInvalidParams, notifications };
    const { result, notification } = await this.requests.waitNotification(subscriptionObjectId, waitTimeout);
    if (result !== 0) return { result, notifications };
    notifications.push(notification!);
    for (const [id, value] of notification!.values) state.subscribedTags.get(id)?.processReadResult(value, 0n);
    for (const [id, code] of notification!.returnValues) state.subscribedTags.get(id)?.processReadResult(null, BigInt(code));
    if (creditLimitStep > 0 && notification!.notificationCreditTick >= state.nextCreditLimit - 1) {
      state.nextCreditLimit = (state.nextCreditLimit + creditLimitStep) % 255;
      if (state.nextCreditLimit === 0) state.nextCreditLimit = creditLimitStep;
      return { result: await this.subscriptionSetCreditLimit(subscriptionObjectId, state.nextCreditLimit), notifications };
    }
    return { result: 0, notifications };
  }
  async delete(subscriptionObjectId: number): Promise<number> {
    if (subscriptionObjectId === 0) return 0;
    this.subscriptions.delete(subscriptionObjectId);
    return this.session.deleteObject(subscriptionObjectId);
  }
}
