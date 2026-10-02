import test from 'node:test';
import assert from 'node:assert/strict';
import { S7CommPlusCommunicationResourceSnapshot, S7CommPlusCommunicationResources, ValueDInt, ValueUDInt, Ids } from '../dist/index.js';
test('resource reads preserve prior values for missing, failed and wrongly typed items', async () => {
  const snapshot = new S7CommPlusCommunicationResourceSnapshot();
  const session = { async readValues(addresses) {
    assert.deepEqual(addresses.map(a => a.copyLocalIds()[0]), [1000, 1001, 0, 1, 2]);
    assert.ok(addresses.every(a => a.accessArea === Ids.ObjectRoot && a.accessSubArea === Ids.SystemLimits));
    return { result: 77, values: [new ValueDInt(12), new ValueDInt(13), new ValueDInt(5), new ValueUDInt(6), new ValueDInt(100)], errors: [0n, 1n, 0n, 0n] };
  } };
  assert.equal(await snapshot.readMax(session), 77);
  assert.deepEqual([snapshot.tagsPerReadRequestMax, snapshot.tagsPerWriteRequestMax, snapshot.plcSubscriptionsMax, snapshot.plcAttributesMax, snapshot.subscriptionMemoryMax], [12, 20, 5, 0, 0]);
  session.readValues = async addresses => {
    assert.ok(addresses.every(a => a.accessSubArea === Ids.FreeItems));
    assert.deepEqual(addresses.map(a => a.copyLocalIds()[0]), [0, 1, 2]);
    return { result: 0, values: [new ValueDInt(2), new ValueDInt(3), new ValueDInt(4)], errors: [0n, 0n, 0n] };
  };
  assert.equal(await snapshot.readFree(session), 0);
  const copy = new S7CommPlusCommunicationResources(snapshot); snapshot.plcAttributesFree = 99;
  assert.equal(copy.plcAttributesFree, 3); assert.match(snapshot.toString(), /<TagsPerReadRequestMax>12<\/TagsPerReadRequestMax>/);
});
