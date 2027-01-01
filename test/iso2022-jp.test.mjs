import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Iso2022Encoding } from '../dist/internal/iso2022-encoding.js';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';
import { PlcTagString, PlcTagStringArray, ItemAddress } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const tables = vectors.filter(v => v.kind === 'iso2022JpTable');
const units = value => Array.from({ length: value.length }, (_, i) => value.charCodeAt(i));
test('all three ISO-2022-JP encoders match every C# UTF-16 input including kana conversion', () => {
  assert.equal(tables.length, 3);
  for (const table of tables) {
    const encoding = Iso2022Encoding.getCodePage(table.codePage), hash = createHash('sha256');
    for (let unit = 0; unit < 65536; unit++) hash.update(encoding.getBytes(String.fromCharCode(unit)));
    assert.equal(hash.digest('base64'), table.encodeHash, `${table.codePage}`);
  }
});
test('all three ISO-2022-JP decoders match every byte pair in ASCII, JIS and kana modes', () => {
  const cases = vectors.filter(v => v.kind === 'iso2022JpPairTable'); assert.equal(cases.length, 9);
  for (const vector of cases) {
    const encoding = Iso2022Encoding.getCodePage(vector.codePage), prefix = Buffer.from(vector.prefix, 'hex');
    const pairs = Buffer.from(vector.pairsBase64, 'base64'), lengths = Buffer.from(vector.lengthsBase64, 'base64');
    for (let pair = 0; pair < 65536; pair++) {
      const packed = pairs.readUInt32LE(pair * 4), length = lengths[pair];
      const expected = length === 0 ? '' : length === 1 ? String.fromCharCode(packed & 65535) : String.fromCharCode(packed & 65535, packed >>> 16);
      assert.equal(encoding.getString(Buffer.concat([prefix, Buffer.from([pair >>> 8, pair & 255])])), expected, `${vector.codePage}:${vector.prefix}:${pair.toString(16)}`);
    }
  }
});
test('Japanese modes, shifted kana, invalid escapes, high-bit mappings and prefix flushes match C#', () => {
  const encoded = vectors.filter(v => v.kind === 'iso2022JpEncoding'), decoded = vectors.filter(v => v.kind === 'iso2022JpDecoding');
  assert.equal(encoded.length, 1539); assert.equal(decoded.length, 39522);
  for (const vector of encoded) {
    const encoding = Iso2022Encoding.getCodePage(vector.codePage), input = String.fromCharCode(...vector.units);
    const bytes = encoding.getBytes(input); assert.equal(bytes.toString('hex'), vector.hex, `${vector.codePage}`);
    assert.deepEqual(units(encoding.getString(bytes)), vector.decodedUnits);
    for (const alias of tables.find(v => v.codePage === vector.codePage).aliases) {
      assert.equal(encodeText(input, alias.toUpperCase()).toString('hex'), vector.hex);
      assert.deepEqual(units(decodeText(bytes, alias)), vector.decodedUnits);
    }
  }
  for (const vector of decoded) assert.deepEqual(units(Iso2022Encoding.getCodePage(vector.codePage).getString(Buffer.from(vector.hex, 'hex'))), vector.units, `${vector.codePage}:${vector.hex}`);
});
test('Japanese STRING scalar/array storage includes escape bytes and converted kana', () => {
  for (const table of tables.filter(v => v.aliases.length)) {
    const vector = vectors.find(v => v.kind === 'iso2022JpEncoding' && v.codePage === table.codePage && v.units.length > 10);
    const input = String.fromCharCode(...vector.units), expected = Buffer.from(vector.hex, 'hex');
    const tag = new PlcTagString('Test', new ItemAddress(), 123, 64); tag.setStringEncoding(table.aliases[0]); tag.value = input;
    const wire = tag.getWriteValue(), bytes = wire.getValue(); assert.equal(bytes.length, 66); assert.equal(bytes[1], expected.length);
    assert.deepEqual(Buffer.from(bytes.slice(2, 2 + expected.length)), expected);
    tag.processReadResult(wire, 0n); assert.deepEqual(units(tag.value), vector.decodedUnits);
    const array = new PlcTagStringArray('Test', new ItemAddress(), 123, 64); array.setStringEncoding(table.aliases[0]); array.value = [input, input];
    const arrayWire = array.getWriteValue(); assert.equal(arrayWire.getValue().length, 132);
    array.processReadResult(arrayWire, 0n); assert.deepEqual(array.value.map(units), [vector.decodedUnits, vector.decodedUnits]);
    const short = new PlcTagString('Short', new ItemAddress(), 123, 6); short.setStringEncoding(table.aliases[0]);
    assert.throws(() => { short.value = 'ｶ'; }, { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
  }
});
