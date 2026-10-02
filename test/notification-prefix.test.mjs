import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Notification, Reader, Writer, ValueDInt, PObject } from '../dist/index.js';

test('fresh and reused notification prefixes retain C# lengths, cursor, partial fields, entries and exceptions', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(v => v.kind === 'notificationPrefix' || v.kind === 'notificationReusedPrefix');
  const sources = vectors.filter(v => v.kind === 'notification'); assert.equal(sources.length, 36);
  assert.equal(cases.length, sources.reduce((count, v) => count + Buffer.from(v.hex, 'hex').length * 4, 0));
  const mismatches = [];
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.hex, 'hex')); reader.offset = v.style === 'pdu' ? 2 : 0;
    const notification = new Notification(v.version);
    if (v.kind === 'notificationReusedPrefix') {
      Object.assign(notification, { subscriptionObjectId: 99, unknown2: 101, unknown3: 102, unknown4: 103,
        notificationCreditTick: 104, notificationSequenceNumber: 123, subscriptionChangeCounter: 105,
        add1Timestamp: 621355968000009999n, add1SubscriptionChangeCounter: 106,
        p2SubscriptionObjectId: 107, p2Unknown1: 108, p2ReturnValue: 0x77 });
      notification.values.set(42, new ValueDInt(-3)); notification.returnValues.set(43, 3);
      notification.onlineStatusTableValues.set(255, 0xff010101);
      notification.p2Objects = [new PObject(99, 42, 7)]; notification.trailingBytes = Buffer.from([0xaa, 0xbb]);
    }
    const originalObjects = notification.p2Objects, originalTrailing = notification.trailingBytes;
    let length = null, error;
    try { length = notification.deserialize(reader); } catch (failure) { error = failure; }
    const fields = ['SubscriptionObjectId', 'Unknown2', 'Unknown3', 'Unknown4', 'NotificationCreditTick',
      'NotificationSequenceNumber', 'SubscriptionChangeCounter', 'Add1SubscriptionChangeCounter',
      'P2SubscriptionObjectId', 'P2Unknown1', 'P2ReturnValue'];
    const expected = { length: v.length, position: v.position, errorType: v.errorType, message: v.message,
      timestampTicks: v.timestampTicks, objectCount: v.objectCount, trailingHex: v.trailingHex,
      objectsRetained: v.objectsRetained, trailingRetained: v.trailingRetained,
      values: v.values, returnValues: v.returnValues, onlineValues: v.onlineValues };
    const actual = { length, position: reader.offset, errorType: error?.name ?? null, message: error?.message ?? null,
      timestampTicks: notification.add1Timestamp.toString(), objectCount: notification.p2Objects?.length ?? null,
      trailingHex: notification.trailingBytes?.toString('hex') ?? null,
      objectsRetained: notification.p2Objects === originalObjects, trailingRetained: notification.trailingBytes === originalTrailing,
      values: [...notification.values].map(([key, value]) => {
        const bytes = new Writer(); let failure = null;
        try { value.serialize(bytes); } catch (error) { failure = error.name; }
        return { key, hex: bytes.build().toString('hex'), failure };
      }),
      returnValues: [...notification.returnValues].map(([key, value]) => ({ key, value })),
      onlineValues: [...notification.onlineStatusTableValues].map(([key, value]) => ({ key, value })) };
    for (const field of fields) {
      expected[field] = v[field]; actual[field] = notification[field[0].toLowerCase() + field.slice(1)];
    }
    try { assert.deepEqual(actual, expected); }
    catch { mismatches.push({ kind: v.kind, fixture: v.fixture, style: v.style, prefix: v.prefix,
      differences: Object.keys(expected).filter(key => JSON.stringify(actual[key]) !== JSON.stringify(expected[key]))
        .map(key => ({ field: key, actual: actual[key], expected: expected[key] })) }); }
  }
  const groups = new Map();
  for (const mismatch of mismatches) {
    const key = JSON.stringify(mismatch.differences.map(d => [d.field, d.field === 'errorType' ? d.actual : null, d.field === 'errorType' ? d.expected : null]));
    const group = groups.get(key);
    if (group) group.count++; else groups.set(key, { count: 1, example: mismatch });
  }
  assert.equal(mismatches.length, 0, JSON.stringify({ count: mismatches.length, groups: [...groups.values()].slice(0, 10) }, null, 2));
});
