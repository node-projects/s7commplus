import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagDTL, ItemAddress, ValueStruct, ValueUInt, ValueByteArray, Writer } from '../dist/index.js';
test('DTL matches C# packed structs, precision, interface timestamps and partial failures', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'dtlTag');
  assert.equal(vectors.length, 30);
  for (const v of vectors) {
    const tag = new PlcTagDTL('Test', new ItemAddress(), 123);
    const structure = new ValueStruct(v.mode === 'wrongId' ? 42 : 0x02000043); structure.packedStructInterfaceTimestamp = 0xffffffffffffffffn;
    const bytes = [7, 0xe8, v.mode === 'badDate' ? 13 : 2, 29, 7, 12, 34, 56, v.ns >>> 24, (v.ns >>> 16) & 255, (v.ns >>> 8) & 255, v.ns & 255];
    if (v.mode !== 'missing') structure.addStructElement(0x02000043, v.mode === 'wrongElement' ? new ValueUInt(1) : new ValueByteArray(bytes));
    const read = () => tag.processReadResult(structure, 0n);
    if (v.threw) assert.throws(read); else read();
    assert.equal(tag.value, BigInt(v.ticks)); assert.equal(tag.valueNanosecond, v.nanosecond); assert.equal(tag.dtlInterfaceTimestamp, BigInt(v.timestamp));
    assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
    const writer = new Writer(); tag.getWriteValue().serialize(writer); assert.equal(writer.build().toString('hex'), v.hex);
  }
});
