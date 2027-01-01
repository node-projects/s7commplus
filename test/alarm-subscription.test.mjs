import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmSubscriptionService } from '../dist/services/alarm-subscription-service.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Writer, Reader, Notification, ValueStruct, ValueWString, Ids } from '../dist/index.js';
import { Functioncode, Opcode } from '../dist/constants.js';

test('alarm subscription matches C# creation bytes, languages, relation IDs and disconnect behavior', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmSubscriptionCreate');
  assert.equal(cases.length, 24);
  let service, hex, disconnections;
  for (const v of cases) {
    if (v.attempt === 0) {
      disconnections = 0;
      service = new S7CommPlusAlarmSubscriptionService({ sessionId2: 0x12345678,
        async sendFunctionAndWait(request) { const writer = new Writer(); request.serialize(writer); hex = writer.build().toString('hex'); return 17; },
        async disconnectTransport() { disconnections++; } });
    }
    assert.deepEqual(await service.create(v.languages, v.credit), { result: v.result, subscriptionObjectId: v.id });
    assert.equal(hex, v.Hex); assert.equal(disconnections, v.Disconnections); assert.equal(service.lastDiagnostic, v.LastDiagnostic);
  }
});

test('alarm subscription retains diagnostics, routes notifications and handles credit/deletion failures', async () => {
  let code = 0xffffffffn, id = 77, sendResult = 0;
  const credits = [], deleted = [], notifications = [];
  const session = {
    sessionId2: 2,
    async sendFunctionAndWait() { return 0; },
    get receivedPdu() { return new Reader(new Writer().u8(2).u8(Opcode.Response).u16(0).u16(Functioncode.CreateObject).u16(0).u16(0).u8(0x34).vlq(code).u8(1).vlq(id).u32(0).build()); },
    async sendFunction(request) { credits.push([request.inObjectId, request.value.getValue()]); return sendResult; },
    async deleteObject(id) { deleted.push(id); return 31; },
    async waitForNotification(objectId, timeout) { assert.equal(objectId, id); assert.equal(timeout, 100); return notifications.shift(); },
    async disconnectTransport() { assert.fail('PLC rejection must not disconnect'); },
  };
  const service = new S7CommPlusAlarmSubscriptionService(session);
  assert.equal((await service.create(null)).result, 0x200000); assert.equal(service.lastDiagnostic, 'Create failed with Returnvalue = 0xFFFFFFFF');
  code = 0n; assert.deepEqual(await service.create([1031], 250), { result: 0, subscriptionObjectId: 77 }); assert.equal(service.lastDiagnostic, '');
  // The legacy timeout-only overload targets zero, matching C# rather than choosing the first subscription.
  assert.equal((await service.waitForNotifications(100)).result, 0x200000);
  const n = new Notification(2); n.notificationCreditTick = 249;
  notifications.push({ result: 0, notification: n });
  assert.deepEqual(await service.waitForNotifications(77, 100, 5), { result: 0, notifications: [n] }); assert.deepEqual(credits, [[77, 5]]);
  n.notificationCreditTick = 4; sendResult = 19; notifications.push({ result: 0, notification: n });
  assert.equal((await service.waitForNotifications(77, 100, 5)).result, 19); assert.deepEqual(credits, [[77, 5], [77, 10]]);
  notifications.push({ result: 29, notification: null });
  assert.deepEqual(await service.waitForNotifications(77, 100, 5), { result: 29, notifications: [] });
  assert.equal(await service.delete(77), 31); assert.equal((await service.waitForNotifications(77, 100, 5)).result, 0x200000);
  assert.equal(await service.delete(0), 0); assert.deepEqual(deleted, [77]);
  id = 78; await service.create([], -1); notifications.push({ result: 0, notification: n });
  assert.equal((await service.waitForNotifications(78, 100, 0)).result, 0); assert.equal(credits.length, 2);
});

test('alarm request bytes match C# across physical S7-1200, S7-1500, simulation and legacy sessions', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmDevice');
  assert.equal(cases.length, 16);
  for (const v of cases) {
    const session = new NativeProtocolSession();
    session.setSessionIds(1, 0x12345678);
    session.serverSessionVersion = new ValueStruct(Ids.ServerSessionVersion);
    if (v.device) session.serverSessionVersion.addStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(v.device));
    if (v.legacy) session.legacyAuthentication = { keyFamily: 1 };
    let hex;
    session.sendFunctionAndWait = async request => {
      const writer = new Writer(); request.serialize(writer); hex = writer.build().toString('hex'); return 17;
    };
    await session.createAlarmSubscription([1031], 10);
    assert.equal(hex, v.Hex, String(v.device));
  }
});
