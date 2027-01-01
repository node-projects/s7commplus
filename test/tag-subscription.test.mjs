import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusTagSubscriptionService } from '../dist/services/tag-subscription-service.js';
import { PlcTagInt, ItemAddress, Writer, Reader, ValueInt, Notification } from '../dist/index.js';
import { Functioncode, Opcode } from '../dist/constants.js';

test('tag subscription create matches C# packets, relation increments and failure disconnects', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tagSubscriptionCreate');
  assert.equal(cases.length, 18);
  let service, hex, disconnections;
  for (const v of cases) {
    if (v.attempt === 0) {
      disconnections = 0;
      service = new S7CommPlusTagSubscriptionService({ sessionId2: 0x12345678,
        async sendFunctionAndWait(request) { const writer = new Writer(); request.serialize(writer); hex = writer.build().toString('hex'); return 17; },
        async disconnectTransport() { disconnections++; } });
    }
    const tags = Array.from({ length: v.count }, (_, i) => new PlcTagInt('tag' + i, new ItemAddress('8A0E0001.A.1.2.3.4.5'), 5));
    assert.deepEqual(await service.create(tags, 1000, v.credit), { result: v.result, subscriptionObjectId: v.id });
    assert.equal(hex, v.Hex); assert.equal(disconnections, v.Disconnections);
  }
});

function fixture(returnValue = 0, objectId = 77) {
  const credits = [], deleted = [], waits = [], notifications = [];
  const session = {
    sessionId2: 2, sendResult: 0, deleteResult: 0,
    async sendFunctionAndWait() { return 0; },
    get receivedPdu() { return new Reader(new Writer().u8(2).u8(Opcode.Response).u16(0).u16(Functioncode.CreateObject).u16(0).u16(0).u8(0x34).vlq(returnValue).u8(1).vlq(objectId).u32(0).build()); },
    async sendFunction(request) { credits.push(request.value.getValue()); return this.sendResult; },
    async deleteObject(id) { deleted.push(id); return this.deleteResult; },
    async waitForNotification(id, ms) { waits.push([id, ms]); return notifications.shift(); },
    async disconnectTransport() { assert.fail('PLC rejection does not disconnect'); },
  };
  return { session, credits, deleted, waits, notifications, service: new S7CommPlusTagSubscriptionService(session) };
}
test('tag subscription dispatches values/errors, renews credits through wrap and removes state on delete', async () => {
  const f = fixture(), tag = new PlcTagInt('tag', new ItemAddress(), 5);
  assert.equal((await f.service.waitForNotifications(77, 100, 5)).result, 0x200000);
  assert.deepEqual(await f.service.create([tag], 1000, 250), { result: 0, subscriptionObjectId: 77 });
  const n = new Notification(2); n.notificationCreditTick = 249; n.values.set(1, new ValueInt(42)); n.values.set(99, new ValueInt(7));
  f.notifications.push({ result: 0, notification: n });
  assert.deepEqual(await f.service.waitForNotifications(77, 100, 5), { result: 0, notifications: [n] });
  assert.equal(tag.value, 42); assert.equal(tag.quality, 0xc0); assert.deepEqual(f.credits, [5]);
  n.values.clear(); n.returnValues.set(1, 3); n.notificationCreditTick = 4; f.session.sendResult = 19;
  f.notifications.push({ result: 0, notification: n });
  assert.equal((await f.service.waitForNotifications(77, 100, 5)).result, 19);
  assert.equal(tag.lastReadError, 3n); assert.equal(tag.quality, 0); assert.deepEqual(f.credits, [5, 10]);
  f.notifications.push({ result: 29, notification: null });
  assert.deepEqual(await f.service.waitForNotifications(77, 100, 5), { result: 29, notifications: [] });
  f.session.deleteResult = 31; assert.equal(await f.service.delete(77), 31);
  assert.equal((await f.service.waitForNotifications(77, 100, 5)).result, 0x200000);
  assert.equal(await f.service.delete(0), 0); assert.deepEqual(f.deleted, [77]);
});
test('PLC create rejection stays local and unlimited subscriptions honor disabled renewal', async () => {
  const rejected = fixture(1);
  assert.deepEqual(await rejected.service.create([], 1000), { result: 0x200000, subscriptionObjectId: 0,
    diagnostic: 'PLC rejected a subscription with 0 native items. CreateObject return value 0x0000000000000001.' });
  const f = fixture(); await f.service.create([], 1000, -1);
  const n = new Notification(2); f.notifications.push({ result: 0, notification: n });
  assert.equal((await f.service.waitForNotifications(77, 100, 0)).result, 0); assert.deepEqual(f.credits, []);
});
