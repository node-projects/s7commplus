import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('Pointer, ANY and WCHAR tags match C# protocol mapping and diagnostics', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'specialPlcTag');
  assert.equal(vectors.length, 45);
  for (const v of vectors) {
    const tag = new driver['PlcTag' + v.name]('Test', new driver.ItemAddress('52.1'), 123);
    tag.value = v.name === 'WChar' ? String.fromCharCode(v.seed) : Array.from({ length: v.name === 'Pointer' ? 6 : 10 }, (_, i) => (v.seed + i * 31) & 255);
    const protocol = tag.getWriteValue(), writer = new driver.Writer(); protocol.serialize(writer);
    assert.equal(writer.build().toString('hex'), v.hex);
    tag.processReadResult(v.mode === 'good' ? protocol : v.mode === 'wrong' ? new driver.ValueWString('wrong') : null, v.mode === 'error' ? 123n : 0n);
    assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
    if (v.name !== 'WChar' && v.mode === 'good') assert.equal(tag.value, protocol.getValue());
  }
});

test('Special tags preserve pointer defaults, short-data errors and UTF-16 code units', () => {
  for (const [Type, count] of [[driver.PlcTagPointer, 6], [driver.PlcTagAny, 10]]) {
    const tag = new Type('Test', new driver.ItemAddress(), 0);
    assert.deepEqual(tag.value, new Array(count).fill(0));
    tag.processReadResult(new driver.ValueUSIntArray([1]), 0n);
    assert.equal(tag.quality, 0xc0); assert.throws(() => tag.toString(), RangeError);
  }
  const tag = new driver.PlcTagWChar('Test', new driver.ItemAddress(), 0);
  tag.value = '\ud800'; assert.equal(tag.getWriteValue().getValue(), 0xd800);
  assert.throws(() => { tag.value = '😀'; });
  assert.throws(() => { tag.value = ''; });
});
