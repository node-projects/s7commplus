import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, Notification, ValueInt, ValueBool, ValueUSInt, ValueUInt, ValueBlob, ValueBlobSparseArray, BlobEntry } from '../dist/index.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';

test('live trace notifications match C# typed fields, large-buffer fallback, credit errors and read ordering', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'tisTraceLiveNotification');
  assert.equal(cases.length, 240);
  for (const vector of cases) {
    const notification = new Notification(2); notification.add1Timestamp = 621355968001234567n;
    notification.notificationSequenceNumber = 0xffffffff; notification.notificationCreditTick = 255;
    let resultValue;
    if (vector.payload === 'wrong') resultValue = new ValueInt(42);
    if (vector.payload === 'empty' || vector.payload === 'blob') resultValue = new ValueBlob(0,
      vector.payload === 'empty' ? Buffer.alloc(0) : Buffer.from([1, 2, 3]));
    if (vector.payload === 'sparse' || vector.payload === 'sparseEmpty') resultValue = new ValueBlobSparseArray(new Map([
      [0xffffffff, new BlobEntry(0, vector.payload === 'sparse' ? Buffer.from([9]) : Buffer.alloc(0))],
      [5, new BlobEntry(0, vector.payload === 'sparse' ? Buffer.from([1, 2, 3]) : null)],
      [0, new BlobEntry(0, null)], [1, new BlobEntry(0, Buffer.alloc(0))]
    ]));
    if (resultValue) notification.values.set(9, resultValue);
    if (vector.fields !== 'absent') {
      notification.values.set(11, vector.fields === 'wrong' ? new ValueUSInt(1) : new ValueBool(vector.fields === 'trueMax'));
      notification.values.set(10, vector.fields === 'wrong' ? new ValueUInt(255) : new ValueUSInt(vector.fields === 'trueMax' ? 255 : 0));
    }
    const calls = []; let replyIndex = 0;
    const send = async request => {
      const writer = new Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex'));
      if (vector.fields === 'mutated') {
        notification.values.get(11).value = true; notification.values.get(10).value = 255;
        notification.add1Timestamp = 621355968001234667n; notification.notificationSequenceNumber = 7; notification.notificationCreditTick = 8;
      }
      const reply = vector.replies[replyIndex++]; assert.ok(reply, JSON.stringify(vector));
      if (reply.hex !== null) session.receivedPdu = new Reader(Buffer.from(reply.hex, 'hex'));
      return reply.result;
    };
    const session = { sessionId: 1, sendFunction: send, sendFunctionAndWait: send, checkResponse: () => 0,
      async waitForNotification(id, timeout) { calls.push(`wait:${id}:${timeout}`); return { result: 0, notification }; }
    };
    const service = new S7CommPlusTisTraceSubscriptionService(session);
    service.subscriptions.set(200, { jobObjectId: 100, subscriptionObjectId: 200, subscriptionRefObjectId: 201 });
    const result = await service.waitForNotifications(200, 50); assert.equal(result.notifications.length, 1);
    const converted = result.notifications[0];
    const retained = resultValue instanceof ValueBlob ? converted.rawResult === resultValue.getValue()
      : vector.payload === 'sparse' && converted.rawResult === resultValue.getValue().get(5).value;
    assert.equal(replyIndex, vector.replies.length);
    assert.deepEqual({ result: result.result, calls, diagnostic: service.lastDiagnostic, retained,
      timestamp: converted.timestamp.toString(), sequence: converted.sequenceNumber, tick: converted.creditTick,
      jobEnabled: converted.jobEnabled, notificationCredit: converted.notificationCredit,
      raw: converted.rawResult.toString('hex'), rawLarge: converted.rawLargeBuffer.toString('hex')
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'payload', 'fields', 'large', 'creditResult', 'replies'].includes(key))),
    JSON.stringify({ payload: vector.payload, fields: vector.fields, large: vector.large, creditResult: vector.creditResult }));
  }
});
