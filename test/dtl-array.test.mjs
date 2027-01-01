import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagDTLArray, PlcTagDTL, ItemAddress, Writer, ValueStructArray, ValueStruct } from '../dist/index.js';
test('DTL arrays match C# companion arrays, direct reads and aggregate transfer', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'dtlArray');
  assert.equal(vectors.length, 12);
  for (const v of vectors) {
    const tag = new PlcTagDTLArray('Test', new ItemAddress(), 123);
    tag.value = v.ticks.map(BigInt);
    if (v.companion) { tag.valueNanosecond = Array.from({ length: v.count }, (_, i) => 123 + i); tag.dtlInterfaceTimestamps = Array(v.count).fill(42n); }
    const wire = tag.getWriteValue(), writer = new Writer(); wire.serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
    if (v.aggregate) {
      const elements = wire.getValue().map(value => { const child = new PlcTagDTL('Element', new ItemAddress(), 123); child.processReadResult(value, 0n); return child; });
      tag.setAggregateElements(elements); tag.completeAggregateRead(0n); tag.prepareAggregateWrite();
      assert.deepEqual(elements.map(e => e.valueNanosecond), v.ns);
      assert.deepEqual(elements.map(e => e.dtlInterfaceTimestamp), v.timestamps.map(BigInt));
    } else tag.processReadResult(wire, 0n);
    assert.deepEqual(tag.valueNanosecond, v.ns); assert.deepEqual(tag.dtlInterfaceTimestamps, v.timestamps.map(BigInt));
    assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
  }
});
test('DTL arrays reject mismatched metadata and retain values on bad direct reads', () => {
  const tag = new PlcTagDTLArray('Test', new ItemAddress(), 123);
  tag.value = [621355968000000000n]; tag.valueNanosecond = [1, 2]; assert.throws(() => tag.getWriteValue());
  tag.valueNanosecond = []; tag.dtlInterfaceTimestamps = [1n, 2n]; assert.throws(() => tag.getWriteValue());
  assert.deepEqual(tag.valueNanosecond, [0]); tag.dtlInterfaceTimestamps = [];
  const previous = tag.value; tag.processReadResult(new ValueStructArray([new ValueStruct(42)]), 0n);
  assert.equal(tag.quality, 0); assert.equal(tag.value, previous);
  for (const name of ['value', 'valueNanosecond', 'dtlInterfaceTimestamps']) assert.throws(() => { tag[name] = null; });
  tag.value = [621355968000000000n, 621355968000000000n]; tag.valueNanosecond = [];
  tag.dtlInterfaceTimestamps = [42n, 43n]; assert.throws(() => tag.getWriteValue(), /same interface timestamp/);
});
