import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('Array tags match C# defaults, ownership, diagnostics and aggregate round trips', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'plcTagArray');
  assert.equal(vectors.length, 33);
  const encode = value => { const w = new driver.Writer(); value.serialize(w); return w.build().toString('hex'); };
  for (const v of vectors) {
    const tag = new driver['PlcTag' + v.name + 'Array']('Test', new driver.ItemAddress('52.1'), 123);
    assert.equal(encode(tag.getWriteValue()), v.defaults);
    const values = Array.from({ length: v.count }, (_, i) => v.name === 'Bool' ? i % 2 === 0 : i + 1);
    tag.value = values;
    const protocol = tag.getWriteValue(); assert.equal(protocol.getValue() !== values, v.copiedOnWrite);
    tag.processReadResult(protocol, 0n); assert.equal(tag.value === protocol.getValue(), v.sharesRead);
    assert.equal(encode(tag.getWriteValue()), v.hex); assert.equal(tag.toString(), v.goodDiagnostic);
    tag.processReadResult(null, 123n); assert.equal(tag.toString(), v.errorDiagnostic);
    const elements = values.map(value => { const e = new driver['PlcTag' + v.name]('Element', new driver.ItemAddress('52.1'), 123); e.value = value; return e; });
    tag.setAggregateElements(elements); tag.completeAggregateRead(0n);
    assert.equal(tag.quality, v.aggregateQuality); assert.equal(tag.aggregateValue === tag.value, v.aggregateMirrored);
    tag.value = values; tag.prepareAggregateWrite(); assert.equal(elements.map(e => encode(e.getWriteValue())).join(''), v.elements);
    tag.value = [...values, v.name === 'Bool' ? false : 0];
    if (v.mismatchThrows) assert.throws(() => tag.prepareAggregateWrite()); else tag.prepareAggregateWrite();
  }
});
