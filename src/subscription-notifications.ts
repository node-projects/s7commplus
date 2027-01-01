// Port of notification and concrete facade classes in S7CommPlusSubscriptions.cs. LGPL-3.0-or-later.
import { S7CommPlusSubscription } from './subscriptions.js';
import { Notification, S7CommPlusNotificationReturnCode } from './core/notification.js';
import type { PlcTag } from './client-api/plc-tag.js';
import { S7CommPlusAlarm } from './alarming/alarm.js';
import type { S7CommPlusLogger } from './client-options.js';
import { ProtocolError } from './binary.js';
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
  private notificationReplay: S7CommPlusAlarmNotification[] | null = [];
  readonly languageIds: readonly number[];
  constructor(languageIds: Iterable<number> | null, readonly alarmTextLanguageId: number,
    private readonly textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null = null,
    private readonly alarmClassNames: ReadonlyMap<number, string> | null = null,
    private readonly logger: S7CommPlusLogger | null = null) {
    super(); this.languageIds = Object.freeze([...new Set(languageIds ?? [])]);
    this.on('newListener', (event, listener) => {
      if (event !== 'notificationReceived') return;
      const replay = this.notificationReplay?.slice() ?? [];
      if (replay.length > 0) void Promise.resolve().then(() => {
        for (const notification of replay) listener.call(this, new S7CommPlusAlarmNotificationEventArgs(notification));
      }).catch(() => {});
    });
  }
  get receivesAllAlarmTextLanguages(): boolean { return this.languageIds.length === 0; }
  get bufferedNotificationCount(): number { return this.notificationReplay?.length ?? 0; }
  /** Release retained alarms after attaching listeners. Scheduled deliveries still run. */
  disableNotificationReplay(): void { this.notificationReplay = null; }
  applyAlarmClassName(alarm: S7CommPlusAlarm): void {
    alarm.alarmClassName = alarm.hmiInfo ? this.alarmClassNames?.get(alarm.hmiInfo.alarmClass) ?? '' : '';
  }
  publish(notification: Notification): void {
    const alarms: S7CommPlusAlarm[] = [];
    requireClrReference(notification);
    for (const object of notification.p2Objects ?? []) {
      let alarm: S7CommPlusAlarm | null = null, error: Error | undefined;
      try {
        alarm = S7CommPlusAlarm.fromNotificationObject(object, this.alarmTextLanguageId, this.textListResolver);
      } catch (ex) {
        if (!(ex instanceof Error) || !(ex instanceof TypeError || ex instanceof RangeError || ex instanceof ProtocolError ||
          ['KeyNotFoundException', 'InvalidCastException', 'IndexOutOfRangeException', 'ArgumentException',
            'FormatException', 'OverflowException', 'EndOfStreamException'].includes(ex.name))) throw ex;
        error = ex;
      }
      if (!alarm) {
        this.logger?.log('warning', `Skipping unsupported or malformed alarm object in notification ${notification.notificationSequenceNumber}, class ${object.classId}, attribute IDs [${[...object.attributes.keys()].sort((a,b) => a - b).join(', ')}].`, error);
        continue;
      }
      this.applyAlarmClassName(alarm);
      alarms.push(alarm);
    }
    const alarmNotification = new S7CommPlusAlarmNotification(notification.add1Timestamp, notification.notificationSequenceNumber, notification.notificationCreditTick, notification.p2ReturnValue, alarms);
    if (this.notificationReplay) {
      if (this.notificationReplay.length === S7CommPlusAlarmSubscription.maxReplayNotifications) this.notificationReplay.shift();
      this.notificationReplay.push(alarmNotification);
    }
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
