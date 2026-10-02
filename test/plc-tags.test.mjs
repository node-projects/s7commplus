import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('Primitive PLC tags match C# read errors, exact types, quality, diagnostics and writes', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'plcTag');
  assert.equal(vectors.length, 60);
  for (const v of vectors) {
    const tag = new driver['PlcTag' + v.name]('Test', new driver.ItemAddress('52.1'), 123);
    const value = driver.PValue.deserialize(new driver.Reader(Buffer.from(v.hex, 'hex')));
    tag.value = value.getValue();
    const read = () => tag.processReadResult(v.mode === 'good' ? value : v.mode === 'wrong' ? new driver.ValueWString('wrong') : null, v.mode === 'error' ? 123n : 0n);
    if (v.threw) assert.throws(read); else read();
    tag.processWriteResult(0xffffffffffffffffn);
    assert.equal(tag.quality, v.quality); assert.equal(tag.lastReadError, BigInt(v.lastReadError));
    assert.equal(tag.lastWriteError, BigInt(v.lastWriteError)); assert.equal(tag.toString(), v.diagnostic);
    const writer = new driver.Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.encoded);
  }
});

test('Aggregate tag base publishes element values and preserves bad-read status', () => {
  const first = new driver.PlcTagDInt('first', new driver.ItemAddress(), 1);
  const second = new driver.PlcTagDInt('second', new driver.ItemAddress(), 1);
  first.value = 12; second.value = 34;
  const parent = new driver.PlcTagDInt('parent', new driver.ItemAddress(), 1);
  parent.setAggregateElements([first, second]); parent.completeAggregateRead(0n);
  assert.deepEqual(parent.aggregateValue, [12, 34]); assert.equal(parent.quality, 0xc0);
  parent.prepareAggregateWrite(); assert.equal(first.value, 12);
  parent.completeAggregateRead(7n); assert.equal(parent.aggregateValue, null); assert.equal(parent.lastReadError, 7n); assert.equal(parent.quality, 0);
  class DerivedValue extends driver.ValueDInt {}
  first.processReadResult(new DerivedValue(42), 0n); assert.equal(first.quality, 0); assert.equal(first.value, 12);
});
