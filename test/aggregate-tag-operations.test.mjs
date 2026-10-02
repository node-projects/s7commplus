import test from 'node:test';
import assert from 'node:assert/strict';
import { VarInfo, Softdatatype, S7CommPlusArrayDimension, ValueDInt, PlcTagDInt, ItemAddress } from '../dist/index.js';
import { S7CommPlusProtocolSymbols } from '../dist/internal/protocol-symbols.js';
import { AggregateTagOperations as Operations } from '../dist/internal/aggregate-tag-operations.js';
function array() {
  return S7CommPlusProtocolSymbols.createResolvedPlcTag(Object.assign(new VarInfo(), { name: 'DB.Array', accessSequence: '8A0E0001.F',
    softdatatype: Softdatatype.S7COMMP_SOFTDATATYPE_DINT, arrayElementCount: 3, arrayDimensions: [new S7CommPlusArrayDimension(-1, 3)] }));
}
test('mixed aggregate results retain item order and first error, including missing item results', () => {
  const aggregate = array(), scalar = new PlcTagDInt('scalar', ItemAddress.datablock(1, 2), 7), tags = [scalar, aggregate];
  assert.deepEqual(Operations.expandAggregateTags(tags), [scalar, ...aggregate.aggregateElements]);
  let result = Operations.completeRead(tags, [1, 2, 3, 4].map(n => new ValueDInt(n)), [0n, 0n, 0n, 0n]);
  assert.equal(result.items[0].tag, scalar); assert.equal(result.items[1].tag, aggregate);
  assert.deepEqual(aggregate.value, [2, 3, 4]); assert.equal(aggregate.quality, 0xc0);
  result = Operations.completeRead(tags, [new ValueDInt(9), null, null], [0n, 21n, 22n]);
  assert.equal(result.items[1].itemError, 21n); assert.equal(result.items[1].isSuccess, false);
  assert.equal(aggregate.quality, 0); assert.equal(aggregate.aggregateValue, null);
  assert.deepEqual(aggregate.aggregateElements.map(t => t.lastReadError), [21n, 22n, 0xffffffffffffffffn]);
  const written = Operations.completeWrite(tags, [0n, 0n, 32n]);
  assert.deepEqual(written.items.map(i => i.itemError), [0n, 32n]);
  assert.equal(aggregate.lastWriteError, 32n);
  assert.deepEqual(aggregate.aggregateElements.map(t => t.lastWriteError), [0n, 32n, 0xffffffffffffffffn]);
});
test('aggregate preparation distributes caller values and rejects an incomplete array', () => {
  const aggregate = array(); aggregate.value = [10, 20, 30]; aggregate.prepareAggregateWrite();
  assert.deepEqual(aggregate.aggregateElements.map(t => t.getWriteValue().getValue()), [10, 20, 30]);
  aggregate.value = [5]; assert.throws(() => aggregate.prepareAggregateWrite(), /requires 3 values/);
  assert.throws(() => Operations.materialize([null]), /null entries/);
});
