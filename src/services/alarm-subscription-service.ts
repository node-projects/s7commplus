// Port of Services/S7CommPlusAlarmSubscriptionService.cs. LGPL-3.0-or-later.
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import { PObject } from '../core/p-object.js';
import { CreateObjectRequest } from '../core/create-object-request.js';
import { ValueWString, ValueUSInt, ValueUInt, ValueLInt, ValueBool, ValueUDInt, ValueInt, ValueUDIntArray, ValueUIntArray } from '../core/primitive-values.js';
import type { ValueStruct } from '../core/struct-values.js';
import type { Notification } from '../core/notification.js';
import { Ids } from '../constants.js';
import { S7Consts } from '../net/errors.js';

class AlarmSubscriptionState { nextCreditLimit = 0; }
export class S7CommPlusAlarmSubscriptionService {
  private readonly requests: S7CommPlusProtocolRequests;
  private readonly subscriptions = new Map<number, AlarmSubscriptionState>();
  private alarmSubscriptionRelationId = 0x7fffc001;
  private diagnostic = '';
  get lastDiagnostic(): string { return this.diagnostic; }
  constructor(private readonly session: IS7CommPlusProtocolSession) { this.requests = new S7CommPlusProtocolRequests(session); }
  reset(): void { this.subscriptions.clear(); }
  private static isS71200(version?: ValueStruct): boolean {
    const device = version?.tryGetStructElement(Ids.LID_SessionVersionSystemPAOMString);
    return device instanceof ValueWString && /(?:^|;)\s*(?:6ES7|6AG1) 21[0-9]-/.test(device.getValue() ?? '');
  }
  async create(languageIds: number[] | null, initialCreditLimit = 10, serverSessionVersion?: ValueStruct, legacyS71200 = false): Promise<{ result: number; subscriptionObjectId: number }> {
    this.diagnostic = ''; languageIds ??= [];
    const state = new AlarmSubscriptionState(); state.nextCreditLimit = initialCreditLimit;
    const subscriptionRelationId = this.alarmSubscriptionRelationId;
    this.alarmSubscriptionRelationId = (subscriptionRelationId + 1) >>> 0;
    const subsobj = new PObject(); subsobj.classId = Ids.ClassSubscription; subsobj.relationId = subscriptionRelationId;
    subsobj.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Subscription_' + subscriptionRelationId));
    subsobj.addAttribute(Ids.SubscriptionFunctionClassId, new ValueUSInt(2));
    subsobj.addAttribute(Ids.SubscriptionMissedSendings, new ValueUInt(0));
    subsobj.addAttribute(Ids.SubscriptionSubsystemError, new ValueLInt(0n));
    subsobj.addAttribute(Ids.SubscriptionRouteMode, new ValueUSInt(2));
    subsobj.addAttribute(Ids.SubscriptionActive, new ValueBool(true));
    subsobj.addAttribute(Ids.SubscriptionReferenceList, new ValueUDIntArray([0x80010000, 0, 0], 0x20));
    subsobj.addAttribute(Ids.SubscriptionCycleTime, new ValueUDInt(0));
    subsobj.addAttribute(Ids.SubscriptionDelayTime, new ValueUDInt(0));
    subsobj.addAttribute(Ids.SubscriptionDisabled, new ValueUSInt(0));
    subsobj.addAttribute(Ids.SubscriptionCount, new ValueUSInt(0));
    subsobj.addAttribute(Ids.SubscriptionCreditLimit, new ValueInt(state.nextCreditLimit));
    subsobj.addAttribute(Ids.SubscriptionTicks, new ValueUInt(65535));
    const asrefsobj = new PObject(); asrefsobj.classId = Ids.AlarmSubscriptionRef_Class_Rid;
    asrefsobj.relationId = Ids.GetNewRIDOnServer;
    asrefsobj.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('S7pDriver_Alarming'));
    asrefsobj.addAttribute(Ids.SubscriptionReferenceMode, new ValueUSInt(3));
    asrefsobj.addAttribute(Ids.AlarmSubSystem_AlarmDomain, new ValueUIntArray(new Array<number>(10).fill(0), 0x10));
    if (!legacyS71200 && !S7CommPlusAlarmSubscriptionService.isS71200(serverSessionVersion)) {
      asrefsobj.addAttribute(Ids.AlarmSubscr_AlarmDomain2, new ValueUIntArray([65535], 0x20));
      asrefsobj.addAttribute(Ids.AlarmSubscr_AlarmTextLangIdentifier, new ValueUDIntArray(languageIds, 0x20));
      asrefsobj.addAttribute(Ids.AlarmSubscr_SendAlarmTextIdentifier, new ValueBool(true));
    }
    asrefsobj.addRelation(Ids.AlarmSubscriptionRef_itsAlarmSubsystem, Ids.NativeObjects_theAlarmSubsystem_Rid);
    subsobj.addObject(asrefsobj);
    const request = new CreateObjectRequest(2, 0, true);
    request.transportFlags = 0x34; request.requestId = this.session.sessionId2; request.requestValue = new ValueUDInt(0);
    request.setRequestObject(subsobj);
    const { result, response } = await this.requests.createObject(request);
    if (result !== 0) { await this.session.disconnectTransport(); return { result, subscriptionObjectId: 0 }; }
    if (response!.returnValue !== 0n) {
      this.diagnostic = 'Create failed with Returnvalue = 0x' + response!.returnValue.toString(16).toUpperCase().padStart(8, '0');
      return { result: S7Consts.errCliInvalidParams, subscriptionObjectId: 0 };
    }
    if (response!.objectIds!.length === 0) throw new RangeError('Missing subscription object ID');
    const subscriptionObjectId = response!.objectIds![0]; this.subscriptions.set(subscriptionObjectId, state);
    return { result, subscriptionObjectId };
  }
  waitForNotifications(waitTimeout: number): Promise<{ result: number; notifications: Notification[] }>;
  waitForNotifications(subscriptionObjectId: number, waitTimeout: number, creditLimitStep: number): Promise<{ result: number; notifications: Notification[] }>;
  async waitForNotifications(first: number, second?: number, third = 5): Promise<{ result: number; notifications: Notification[] }> {
    const subscriptionObjectId = second === undefined ? 0 : first, waitTimeout = second ?? first, creditLimitStep = third;
    const notifications: Notification[] = [], state = this.subscriptions.get(subscriptionObjectId);
    if (!state) return { result: S7Consts.errCliInvalidParams, notifications };
    const { result, notification } = await this.requests.waitNotification(subscriptionObjectId, waitTimeout);
    if (result !== 0) return { result, notifications };
    notifications.push(notification!);
    if (creditLimitStep > 0 && notification!.notificationCreditTick >= state.nextCreditLimit - 1) {
      state.nextCreditLimit = (state.nextCreditLimit + creditLimitStep) % 255;
      if (state.nextCreditLimit === 0) state.nextCreditLimit = creditLimitStep;
      return { result: await this.requests.setSubscriptionCreditLimit(subscriptionObjectId, state.nextCreditLimit), notifications };
    }
    return { result: 0, notifications };
  }
  async delete(subscriptionObjectId: number): Promise<number> {
    if (subscriptionObjectId === 0) return 0;
    this.subscriptions.delete(subscriptionObjectId);
    return this.session.deleteObject(subscriptionObjectId);
  }
}
