import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Writer } from '../dist/index.js';
import { S7CommPlusTisTraceRequest, ValueBlob, ValueBool, ValueUSInt, Ids } from '../dist/index.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';
function request() { return Object.assign(new S7CommPlusTisTraceRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) }); }
test('trace and continuing job creation and subscription bytes match C#', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tisTraceCreate' || v.kind === 'tisTraceSubscription');
  assert.equal(cases.length, 7);
  for (const v of cases) {
    let hex, disconnections = 0;
    const service = new S7CommPlusTisTraceSubscriptionService({ sessionId: 1, sessionId2: 0x12345678,
      async sendFunctionAndWait(req) { const writer = new Writer(); req.serialize(writer); hex = writer.build().toString('hex'); return 17; },
      async disconnectTransport() { disconnections++; } });
    let result;
    if (v.kind === 'tisTraceSubscription') result = await service.createSubscription('Trace測試', { jobObjectId: 100 });
    else {
      const input = Object.assign(request(), { requestBlob: Buffer.from([1, 2]), triggerBlob: Buffer.from([3]), interpretationBlob: Buffer.from([6, 7]),
        useContinuingJob: v.continuing, clientData: v.clientData === null ? null : Buffer.from(v.clientData), largeBufferSizeUsed: 4096, jobName: 'Trace測試' });
      const output = await service.create(input); result = output.result; assert.equal(output.subscriptionObjectId, v.id); assert.equal(input.lastLifecycleStage, v.stage);
    }
    assert.equal(result, v.result); assert.equal(hex, v.hex); assert.equal(disconnections, v.disconnections);
  }
});
test('trace request clones owned buffers and validates all required blobs', () => {
  const original = request(); original.clientData = Buffer.from([4]); original.jobName = ' ';
  const copy = original.clone(); copy.validate(); original.requestBlob[0] = 9; original.clientData[0] = 8;
  assert.equal(copy.requestBlob[0], 1); assert.equal(copy.clientData[0], 4); assert.equal(copy.jobName, 'S7pDriver_TisTraceJob');
  for (const field of ['requestBlob', 'triggerBlob', 'interpretationBlob']) {
    const invalid = request(); invalid[field] = Buffer.alloc(0); assert.throws(() => invalid.validate(), /required/);
  }
});
test('trace service creates both objects, enables credit, decodes notification and cleans up in order', async () => {
  const calls = [], session = { sessionId: 1, sessionId2: 2, async deleteObject(id) { calls.push(['delete', id]); return 0; } };
  const service = new S7CommPlusTisTraceSubscriptionService(session); let creations = 0;
  service.requests.createObject = async req => {
    const job = creations++ === 0; assert.equal(req.requestId, job ? 7 : 2); assert.equal(req.transportFlags, 0x36);
    assert.equal(req.requestObject.classId, job ? Ids.TisTraceJob_Class_Rid : Ids.ClassSubscription);
    if (job) assert.deepEqual(req.requestObject.getAttribute(Ids.TisTraceJob_Interpretation).getValue(), Buffer.from([3]));
    else {
      const refs = req.requestObject.getAttribute(Ids.SubscriptionReferenceList).getValue();
      assert.deepEqual(refs.slice(0, 9), [0x80010000, 0, 3, 0x80120001, 9, 1, 100, 0, Ids.AbstractTisJob_Result]);
      assert.equal(req.requestObject.getObjects()[0].relations.get(Ids.TisSubscriptionRef_itsAssumingJob), 100);
    }
    return { result: 0, response: { returnValue: 0n, objectIds: job ? [100] : [200, 201] } };
  };
  service.requests.setVariableAcknowledged = async (id, attribute, value) => { calls.push(['set', id, attribute, value.getValue()]); return 0; };
  const input = request(); assert.deepEqual(await service.create(input), { result: 0, jobObjectId: 100, subscriptionObjectId: 200 }); assert.equal(input.lastLifecycleStage, 'started');
  service.requests.waitNotification = async (id, timeout) => {
    assert.equal(id, 200); assert.equal(timeout, 50);
    return { result: 0, notification: { add1Timestamp: 99n, notificationSequenceNumber: 4, notificationCreditTick: 2,
      values: new Map([[9, new ValueBlob(0, Buffer.from([5]))], [10, new ValueUSInt(6)], [11, new ValueBool(true)]]) } };
  };
  service.requests.getVariable = async () => ({ result: 0, value: new ValueBlob(0, Buffer.from([7])) });
  let result = await service.waitForNotifications(200, 50);
  assert.equal(result.result, 0); assert.equal(result.notifications[0].jobEnabled, true);
  assert.equal(result.notifications[0].notificationCredit, 6); assert.deepEqual(result.notifications[0].rawLargeBuffer, Buffer.from([7]));
  service.requests.waitNotification = async () => ({ result: 77, notification: null });
  service.requests.getVariable = async () => { const raw = Buffer.alloc(19); raw[0] = 12; raw[16] = raw[17] = raw[18] = 1; return { result: 0, value: new ValueBlob(0, raw) }; };
  service.requests.setVariableAcknowledged = async () => 88; // Acknowledged polling credit errors are surfaced.
  result = await service.waitForNotifications(200, 50); assert.equal(result.result, 88); assert.equal(result.notifications[0].sequenceNumber, 1);
  await service.delete(200); assert.deepEqual(calls.filter(c => c[0] === 'delete'), [['delete', 200]]);
  assert.equal(await service.delete(200), 0); assert.notEqual((await service.waitForNotifications(200, 50)).result, 0);
});
test('inactive trace creation retains notification credit without activating the job', async () => {
  const service = new S7CommPlusTisTraceSubscriptionService({ sessionId2: 2 });
  const ids = [[100], [200, 201]], writes = [];
  service.requests.createObject = async () => ({ result: 0, response: { returnValue: 0n, objectIds: ids.shift() } });
  service.requests.setVariableAcknowledged = async (id, attr, value) => { writes.push([id, attr, value.getValue()]); return 0; };
  const input = Object.assign(request(), { activateOnCreate: false }).clone();
  assert.deepEqual(await service.create(input), { result: 0, jobObjectId: 100, subscriptionObjectId: 200 });
  assert.deepEqual(writes, [[201, Ids.TisSubscriptionRef_IncrementNotificationCredit, 1]]);
  assert.equal(input.lastLifecycleStage, 'installed inactive');
});

test('trace creation cleans up an allocated job on subscription rejection', async () => {
  const deleted = [], service = new S7CommPlusTisTraceSubscriptionService({ sessionId: 1, sessionId2: 2,
    async deleteObject(id) { deleted.push(id); return 0; } });
  let count = 0;
  service.requests.createObject = async () => ({ result: 0, response: { returnValue: count++ ? 1n : 0n, objectIds: count === 1 ? [100] : [] } });
  assert.notEqual((await service.create(request())).result, 0); assert.deepEqual(deleted, [100]);
});
