import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Notification, ValueInt, ValueBool, ValueUSInt, ValueUInt, ValueBlob, ValueBlobSparseArray, BlobEntry,
  S7CommPlusTisResultModel, S7CommPlusTisWatchPointModel, S7CommPlusTisValueModel } from '../dist/index.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';

test('watch notification conversion matches C# typed fields, sparse ordering and retained result buffers', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
    .filter(vector => vector.kind === 'tisWatchConvertNotification'); assert.equal(cases.length, 96);
  const service = new S7CommPlusTisWatchSubscriptionService({});
  const model = new S7CommPlusTisResultModel(), point = Object.assign(new S7CommPlusTisWatchPointModel(), {
    networkId: 'N', uid: 'U', pin: 'P', rloOffset: 0
  });
  point.values.push(Object.assign(new S7CommPlusTisValueModel(), { valueOffset: 0, byteLength: 4, dataType: 'DInt' }));
  model.watchPoints.push(point);
  const state = { resultModel: model, subscriptionRefObjectId: 200 };
  for (const vector of cases) {
    const notification = new Notification(2); notification.add1Timestamp = 621355968001234567n;
    notification.notificationSequenceNumber = 0xffffffff; notification.notificationCreditTick = 255;
    let resultValue;
    if (vector.payload === 'wrong') resultValue = new ValueInt(42);
    if (vector.payload === 'empty' || vector.payload === 'blob') resultValue = new ValueBlob(0,
      vector.payload === 'empty' ? Buffer.alloc(0) : Buffer.from([128, 0, 0, 3]));
    if (vector.payload === 'sparse' || vector.payload === 'sparseEmpty') resultValue = new ValueBlobSparseArray(new Map([
      [0xffffffff, new BlobEntry(0, vector.payload === 'sparse' ? Buffer.from([1, 2, 3, 4]) : Buffer.alloc(0))],
      [5, new BlobEntry(0, vector.payload === 'sparse' ? Buffer.from([128, 0, 0, 3]) : null)],
      [0, new BlobEntry(0, null)], [1, new BlobEntry(0, Buffer.alloc(0))]
    ]));
    if (resultValue) notification.values.set(9, resultValue);
    if (vector.enabled !== 'absent') notification.values.set(11, vector.enabled === 'wrong' ? new ValueUSInt(1) : new ValueBool(vector.enabled === 'true'));
    if (vector.credit !== 'absent') notification.values.set(10, vector.credit === 'wrong' ? new ValueUInt(255) : new ValueUSInt(vector.credit === 'max' ? 255 : 0));
    const converted = service.convertNotification(notification, state);
    const retained = resultValue instanceof ValueBlob ? converted.rawResult === resultValue.getValue()
      : vector.payload === 'sparse' && converted.rawResult === resultValue.getValue().get(5).value;
    const watchPoint = converted.watchPoints[0], value = watchPoint.values[0];
    assert.deepEqual({ timestamp: converted.timestamp.toString(), sequence: converted.sequenceNumber, tick: converted.creditTick,
      jobEnabled: converted.jobEnabled, notificationCredit: converted.notificationCredit, raw: converted.rawResult.toString('hex'), retained,
      networkId: watchPoint.networkId, uid: watchPoint.uid, pin: watchPoint.pin, rlo: watchPoint.rlo,
      rawRloWord: watchPoint.rawRloWord, executionCount: watchPoint.executionCount,
      value: value.rawValue.toString('hex'), display: value.displayValue
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'payload', 'enabled', 'credit'].includes(key))), JSON.stringify(vector));
    service.subscriptions.set(100, state);
    service.requests.waitNotification = async () => ({ result: 0, notification });
    let creditCalls = 0;
    service.requests.setVariable = async () => { creditCalls++; return 0; };
    const result = await service.waitForNotifications(100, 50);
    assert.equal(result.result, 0); assert.equal(creditCalls, 1);
    assert.equal(result.notifications[0].rawResult.toString('hex'), vector.raw);
  }
});
