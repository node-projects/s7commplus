import test from 'node:test';
import assert from 'node:assert/strict';
import { PlcTags, PlcTagDInt, ValueDInt, ItemAddress } from '../dist/index.js';
test('tag batch helpers retain previous state on operation failure and apply per-item results on success', async () => {
  const tags = [new PlcTagDInt('a', ItemAddress.datablock(1, 2), 7), new PlcTagDInt('b', ItemAddress.datablock(1, 3), 7)];
  const session = {
    async readValues(addresses) { assert.equal(addresses[0], tags[0].address); return { result: 0, values: [new ValueDInt(42), null], errors: [0n, 9n] }; },
    async writeValues(addresses, values) { assert.equal(addresses[1], tags[1].address); assert.equal(values[0].getValue(), 42); return { result: 0, errors: [12n, 0n] }; },
  };
  assert.equal(await PlcTags.readTags(session, tags.values()), 0);
  assert.equal(tags[0].value, 42); assert.equal(tags[0].quality, 0xc0); assert.equal(tags[1].lastReadError, 9n); assert.equal(tags[1].quality, 0);
  assert.equal(await PlcTags.writeTags(session, tags), 0); assert.equal(tags[0].lastWriteError, 12n);
  session.readValues = async () => ({ result: 91, values: [], errors: [] });
  session.writeValues = async () => ({ result: 92, errors: [] });
  assert.equal(await PlcTags.readTags(session, tags), 91); assert.equal(tags[0].value, 42);
  assert.equal(await PlcTags.writeTags(session, tags), 92); assert.equal(tags[0].lastWriteError, 12n);
});
