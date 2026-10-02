// Port of notification and concrete facade classes in S7CommPlusSubscriptions.cs. LGPL-3.0-or-later.
import { S7CommPlusSubscription } from './subscriptions.js';
import { Notification, S7CommPlusNotificationReturnCode } from './core/notification.js';
import type { PlcTag } from './client-api/plc-tag.js';
import { S7CommPlusAlarm } from './alarming/alarm.js';
import { requireClrArgument, requireClrReference } from './internal/clr-reference.js';
const emptyAlarms: readonly S7CommPlusAlarm[] = Object.freeze([]);

export class S7CommPlusTagNotificationItem {
  constructor(readonly itemReferenceId: number, readonly tag: PlcTag | null, readonly value: unknown, readonly itemError: bigint) {}
  get isSuccess(): boolean { return this.itemError === 0n; }
}
export class S7CommPlusTagNotification {
  constructor(readonly timestamp: bigint, readonly sequenceNumber: number, readonly creditTick: number, readonly items: readonly S7CommPlusTagNotificationItem[]) {
    requireClrArgument(items, 'items');
  }
}
export class S7CommPlusTagNotificationEventArgs {
  constructor(readonly notification: S7CommPlusTagNotification) { requireClrArgument(notification, 'notification'); }
}
export class S7CommPlusTagSubscription extends S7CommPlusSubscription {
  constructor(readonly tagsByReferenceId: ReadonlyMap<number, PlcTag>) {
    super(); requireClrArgument(tagsByReferenceId, 'tagsByReferenceId');
  }
  publish(notification: Notification): void {
    const items: S7CommPlusTagNotificationItem[] = [];
    for (const [id, value] of requireClrReference(requireClrReference(notification).values)) items.push(new S7CommPlusTagNotificationItem(id, this.tagsByReferenceId.get(id) ?? null, value, 0n));
    for (const [id, code] of requireClrReference(notification.returnValues)) items.push(new S7CommPlusTagNotificationItem(id, this.tagsByReferenceId.get(id) ?? null, null, BigInt(code)));
    items.sort((a, b) => a.itemReferenceId - b.itemReferenceId);
    this.emit('notificationReceived', new S7CommPlusTagNotificationEventArgs(new S7CommPlusTagNotification(notification.add1Timestamp, notification.notificationSequenceNumber, notification.notificationCreditTick, items)));
  }
}
export class S7CommPlusAlarmNotification {
  constructor(readonly timestamp: bigint, readonly sequenceNumber: number, readonly creditTick: number, readonly returnValue: number, readonly alarms: readonly S7CommPlusAlarm[]) {
    requireClrArgument(alarms, 'alarms');
  }
  get isSuccess(): boolean { return this.returnValue === S7CommPlusNotificationReturnCode.AlarmObject; }
}
export class S7CommPlusAlarmNotificationEventArgs {
  constructor(readonly notification: S7CommPlusAlarmNotification) { requireClrArgument(notification, 'notification'); }
}
export class S7CommPlusAlarmSubscription extends S7CommPlusSubscription {
  private static readonly maxReplayNotifications = 256;
  private readonly notificationReplay: S7CommPlusAlarmNotification[] = [];
  readonly languageIds: readonly number[];
  constructor(languageIds: Iterable<number> | null, readonly alarmTextLanguageId: number,
    private readonly textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null = null) {
    super(); this.languageIds = Object.freeze([...new Set(languageIds ?? [])]);
    this.on('newListener', (event, listener) => {
      if (event !== 'notificationReceived') return;
      const replay = [...this.notificationReplay];
      if (replay.length > 0) void Promise.resolve().then(() => {
        for (const notification of replay) listener.call(this, new S7CommPlusAlarmNotificationEventArgs(notification));
      }).catch(() => {});
    });
  }
  get receivesAllAlarmTextLanguages(): boolean { return this.languageIds.length === 0; }
  publish(notification: Notification): void {
    const alarms: S7CommPlusAlarm[] = [];
    requireClrReference(notification);
    for (const object of notification.p2Objects ?? []) {
      const alarm = S7CommPlusAlarm.fromNotificationObject(object, this.alarmTextLanguageId, this.textListResolver);
      if (alarm !== null) alarms.push(alarm);
    }
    const alarmNotification = new S7CommPlusAlarmNotification(notification.add1Timestamp, notification.notificationSequenceNumber, notification.notificationCreditTick, notification.p2ReturnValue, alarms);
    this.notificationReplay.push(alarmNotification);
    while (this.notificationReplay.length > S7CommPlusAlarmSubscription.maxReplayNotifications) this.notificationReplay.shift();
    this.emit('notificationReceived', new S7CommPlusAlarmNotificationEventArgs(alarmNotification));
  }
}
export class S7CommPlusAlarmSubscriptionWithSnapshot {
  readonly activeAlarms: readonly S7CommPlusAlarm[];
  constructor(activeAlarms: readonly S7CommPlusAlarm[] | null, readonly subscription: S7CommPlusAlarmSubscription) {
    this.activeAlarms = activeAlarms ?? emptyAlarms;
    requireClrArgument(subscription, 'subscription');
  }
  disposeAsync(): Promise<void> { return this.subscription.disposeAsync(); }
  [Symbol.asyncDispose](): Promise<void> { return this.disposeAsync(); }
}
