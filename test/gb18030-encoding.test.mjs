import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';
import { PlcTagString, PlcTagStringArray, ItemAddress } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const table = vectors.find(v => v.kind === 'gb18030Table');
const units = value => Array.from({ length: value.length }, (_, i) => value.charCodeAt(i));
function fourBytes(offset) {
  const fourth = offset % 10 + 0x30; offset = Math.floor(offset / 10);
  const third = offset % 126 + 0x81; offset = Math.floor(offset / 126);
  const second = offset % 10 + 0x30; offset = Math.floor(offset / 10);
  return Uint8Array.of(offset + 0x81, second, third, fourth);
}
test('GB18030 matches every C# BMP encoder mapping and direct byte-pair decode', () => {
  assert.ok(table);
  const encode = Buffer.from(table.encodeBase64, 'base64'), pairs = Buffer.from(table.pairsBase64, 'base64'), lengths = Buffer.from(table.lengthsBase64, 'base64');
  for (let unit = 0; unit < 65536; unit++) {
    const bytes = encodeText(String.fromCharCode(unit), 'gb18030');
    let packed = 0; for (const byte of bytes) packed = packed * 256 + byte;
    assert.equal(packed, encode.readUInt32LE(unit * 4), `encoder:${unit}`);
    assert.equal(bytes.length, packed > 65535 ? 4 : packed > 255 ? 2 : 1);
    const pair = pairs.readUInt32LE(unit * 4);
    assert.equal(decodeText(Uint8Array.of(unit >>> 8, unit & 255), 'gb18030'), lengths[unit] === 2
      ? String.fromCharCode(pair & 65535, pair >>> 16) : String.fromCharCode(pair & 65535), `decoder:${unit}`);
  }
});
test('GB18030 matches C# for every supplementary encoder and all 1,587,600 four-byte sequences', () => {
  const encoded = Buffer.alloc(0x100000 * 4);
  for (let scalar = 0x10000; scalar <= 0x10ffff; scalar++) {
    const bytes = encodeText(String.fromCodePoint(scalar), 'gb18030'); assert.equal(bytes.length, 4);
    bytes.copy(encoded, (scalar - 0x10000) * 4);
  }
  assert.equal(createHash('sha256').update(encoded).digest('base64'), table.supplementaryEncodeHash);
  const decoded = Buffer.alloc(1587600 * 4); let offset = 0;
  for (let index = 0; index < 1587600; index++) {
    const value = decodeText(fourBytes(index), 'gb18030');
    for (let i = 0; i < value.length; i++) { decoded.writeUInt16LE(value.charCodeAt(i), offset); offset += 2; }
  }
  assert.equal(createHash('sha256').update(decoded.subarray(0, offset)).digest('base64'), table.fourDecodeHash);
});
test('GB18030 aliases, surrogate fallback, malformed and truncated prefixes match actual C#', () => {
  const encoded = vectors.filter(v => v.kind === 'gb18030Encoding'), decoded = vectors.filter(v => v.kind === 'gb18030Decoding');
  assert.equal(encoded.length, 9); assert.equal(decoded.length, 13686);
  for (const vector of encoded) for (const alias of table.aliases) {
    const bytes = encodeText(String.fromCharCode(...vector.units), alias.toUpperCase());
    assert.equal(bytes.toString('hex'), vector.hex, alias);
    assert.deepEqual(units(decodeText(bytes, alias)), vector.decodedUnits, alias);
  }
  for (const vector of decoded) assert.deepEqual(units(decodeText(Buffer.from(vector.hex, 'hex'), 'gb18030')), vector.units, vector.hex);
});
test('GB18030 scalar and array STRING tags count encoded bytes and retain fixed storage', () => {
  const vector = vectors.find(v => v.kind === 'gb18030Encoding' && v.units.length > 10);
  const input = String.fromCharCode(...vector.units), expected = Buffer.from(vector.hex, 'hex');
  const tag = new PlcTagString('Test', new ItemAddress(), 123, 64); tag.setStringEncoding('gb18030'); tag.value = input;
  const wire = tag.getWriteValue(), bytes = wire.getValue();
  assert.equal(bytes.length, 66); assert.equal(bytes[1], expected.length);
  assert.deepEqual(Buffer.from(bytes.slice(2, 2 + expected.length)), expected);
  tag.processReadResult(wire, 0n); assert.deepEqual(units(tag.value), vector.decodedUnits);
  const array = new PlcTagStringArray('Test', new ItemAddress(), 123, 64); array.setStringEncoding('gb18030'); array.value = [input, input];
  const arrayWire = array.getWriteValue(); assert.equal(arrayWire.getValue().length, 132);
  array.processReadResult(arrayWire, 0n); assert.deepEqual(array.value.map(units), [vector.decodedUnits, vector.decodedUnits]);
  const short = new PlcTagString('Short', new ItemAddress(), 123, 4); short.setStringEncoding('gb18030');
  short.value = '😀'; assert.equal(short.getWriteValue().getValue()[1], 4);
  assert.throws(() => { short.value = '😀A'; }, { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
  assert.equal(short.value, '😀');
});
