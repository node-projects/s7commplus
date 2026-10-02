import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
test('TIME, LTIME, LTOD, LDT and TimeOfDay tags match C# boundaries, diagnostics and wire types', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'timeTag');
  assert.equal(vectors.length, 111);
  for (const v of vectors) {
    const tag = new driver['PlcTag' + v.name]('Test', new driver.ItemAddress('52.1'), 123);
    const value = ['Time', 'TimeOfDay'].includes(v.name) ? Number(v.text) : BigInt(v.text);
    if (v.valid) {
      tag.value = value;
      const protocol = tag.getWriteValue(), writer = new driver.Writer(); protocol.serialize(writer);
      assert.equal(writer.build().toString('hex'), v.hex);
      tag.processReadResult(v.mode === 'good' ? protocol : v.mode === 'wrong' ? new driver.ValueWString('wrong') : null, v.mode === 'error' ? 123n : 0n);
    } else assert.throws(() => { tag.value = value; });
    assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
  }
  const tag = new driver.PlcTagLTOD('Test', new driver.ItemAddress(), 123);
  assert.throws(() => tag.processReadResult(new driver.ValueULInt(86400000000000n), 0n));
  assert.equal(tag.value, 0n); assert.equal(tag.quality, 0x20);
  const tod = new driver.PlcTagTimeOfDay('Test', new driver.ItemAddress(), 123);
  assert.throws(() => tod.processReadResult(new driver.ValueUDInt(86400000), 0n));
  assert.equal(tod.value, 0); assert.equal(tod.quality, 0x20);
});
