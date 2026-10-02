import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusTagSubscription, S7CommPlusAlarmSubscription, S7CommPlusAlarmSubscriptionWithSnapshot,
  S7CommPlusTagNotification, S7CommPlusTagNotificationEventArgs, S7CommPlusAlarmNotification, S7CommPlusAlarmNotificationEventArgs,
  PlcTagInt, ItemAddress, ValueInt, Notification, Reader, PObject } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('tag notifications sort references stably, retain unknown items and preserve protocol values/errors', () => {
  const tag = new PlcTagInt('tag', new ItemAddress(), 5), tags = new Map([[2, tag]]), subscription = new S7CommPlusTagSubscription(tags);
  assert.equal(subscription.tagsByReferenceId, tags);
  const n = new Notification(2); n.add1Timestamp = 621355968001234567n; n.notificationSequenceNumber = 0xffffffff; n.notificationCreditTick = 255;
  const value = new ValueInt(-17); n.values.set(2, value); n.values.set(1, new ValueInt(42)); n.returnValues.set(3, 0x13); n.returnValues.set(2, 3);
  let received; subscription.on('notificationReceived', args => { received = args.notification; }); subscription.publish(n);
  assert.equal(received.timestamp, n.add1Timestamp); assert.equal(received.sequenceNumber, 0xffffffff); assert.equal(received.creditTick, 255);
  assert.deepEqual(received.items.map(i => [i.itemReferenceId, i.itemError, i.isSuccess]), [[1, 0n, true], [2, 0n, true], [2, 3n, false], [3, 19n, false]]);
  assert.equal(received.items[0].tag, null); assert.equal(received.items[1].tag, tag); assert.equal(received.items[1].value, value);
  assert.equal(received.items[2].value, null); assert.equal(tag.value, 0); // Publication does not perform the service's tag mutation.
  const vector = vectors.find(vector => vector.kind === 'subscriptionTagNotification'); assert.ok(vector);
  assert.deepEqual({ timestamp: received.timestamp.toString(), sequence: received.sequenceNumber, credit: received.creditTick,
    retainedTags: subscription.tagsByReferenceId === tags,
    items: received.items.map(item => ({ id: item.itemReferenceId, error: item.itemError.toString(), success: item.isSuccess,
      tag: item.tag === tag, value: item.value instanceof ValueInt ? item.value.getValue() : null, retainedValue: item.value === value }))
  }, Object.fromEntries(Object.entries(vector).filter(([key]) => key !== 'kind')));
});

test('alarm replay boundaries, listener removal and shared notification identities match actual C#', async () => {
  const cases = vectors.filter(vector => vector.kind === 'subscriptionAlarmReplay'); assert.equal(cases.length, 6);
  for (const vector of cases) {
    const languages = [1033, 1031, 1033], subscription = new S7CommPlusAlarmSubscription(languages, 1031);
    languages.push(127);
    for (let i = 1; i <= vector.count; i++) {
      const notification = new Notification(2); notification.notificationSequenceNumber = i; notification.p2ReturnValue = 0x81;
      subscription.publish(notification);
    }
    const first = [], second = [], firstHandler = args => first.push(args.notification);
    subscription.on('notificationReceived', firstHandler);
    subscription.on('notificationReceived', args => second.push(args.notification));
    await Promise.resolve();
    const retained = first.every((item, i) => item === second[i]);
    subscription.off('notificationReceived', firstHandler);
    const notification = new Notification(2); notification.notificationSequenceNumber = vector.count + 1;
    subscription.publish(notification);
    assert.deepEqual({ count: vector.count, languages: subscription.languageIds, wildcard: subscription.receivesAllAlarmTextLanguages,
      retained, first: first.map(item => item.sequenceNumber), second: second.map(item => item.sequenceNumber), success: second.map(item => item.isSuccess)
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => key !== 'kind')));
  }
});

test('alarm subscriptions decode C# wire objects, deduplicate languages and retain bounded replay for each listener', async () => {
  const fixture = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).find(v => v.kind === 'alarm' && v.state === 'coming' && v.language === 1031 && v.messageType === 1);
  const languages = [1033, 1031, 1033], subscription = new S7CommPlusAlarmSubscription(languages, 1031);
  languages.push(127); assert.deepEqual(subscription.languageIds, [1033, 1031]); assert.equal(subscription.receivesAllAlarmTextLanguages, false);
  const n = new Notification(2); n.p2ReturnValue = 0x81; n.p2Objects = [PObject.deserialize(new Reader(Buffer.from(fixture.wireHex, 'hex')))];
  let live; const handler = args => { live = args.notification; }; subscription.on('notificationReceived', handler); subscription.publish(n);
  assert.equal(live.isSuccess, true); assert.equal(live.alarms[0].alarmTexts.languageId, 1031); assert.equal(live.alarms[0].toString().replaceAll('\r\n', '\n'), fixture.diagnostic);
  subscription.off('notificationReceived', handler); n.p2Objects = null;
  for (let i = 1; i <= 300; i++) { n.notificationSequenceNumber = i; subscription.publish(n); }
  const replay1 = [], replay2 = []; subscription.on('notificationReceived', args => replay1.push(args.notification));
  subscription.on('notificationReceived', args => replay2.push(args.notification));
  assert.equal(replay1.length, 0); await Promise.resolve();
  assert.equal(replay1.length, 256); assert.deepEqual(replay1.map(n => n.sequenceNumber), Array.from({ length: 256 }, (_, i) => i + 45));
  assert.deepEqual(replay2, replay1); assert.equal(replay1[0], replay2[0]);
  n.notificationSequenceNumber = 301; n.p2ReturnValue = 0; subscription.publish(n);
  assert.equal(replay1.at(-1).sequenceNumber, 301); assert.equal(replay1.at(-1).isSuccess, false);
});

test('notification guards, wildcard selection, collection references and snapshot disposal follow C#', async () => {
  assert.throws(() => new S7CommPlusTagSubscription(null)); assert.throws(() => new S7CommPlusTagNotification(0n, 0, 0, null));
  assert.throws(() => new S7CommPlusAlarmNotification(0n, 0, 0, 0, null));
  assert.throws(() => new S7CommPlusTagNotificationEventArgs(null)); assert.throws(() => new S7CommPlusAlarmNotificationEventArgs(null));
  const items = [], alarms = []; assert.equal(new S7CommPlusTagNotification(0n, 0, 0, items).items, items);
  assert.equal(new S7CommPlusAlarmNotification(0n, 0, 0, 0x81, alarms).alarms, alarms);
  const subscription = new S7CommPlusAlarmSubscription(null, 0); assert.equal(subscription.receivesAllAlarmTextLanguages, true);
  const snapshot = new S7CommPlusAlarmSubscriptionWithSnapshot(alarms, subscription); assert.equal(snapshot.activeAlarms, alarms);
  let stopped = false; subscription.start(signal => new Promise(resolve => signal.addEventListener('abort', () => { stopped = true; resolve(); })));
  await Promise.resolve(); await snapshot.disposeAsync(); assert.equal(stopped, true);
  assert.throws(() => new S7CommPlusAlarmSubscriptionWithSnapshot([], null));
  assert.deepEqual(new S7CommPlusAlarmSubscriptionWithSnapshot(null, subscription).activeAlarms, []);
});
