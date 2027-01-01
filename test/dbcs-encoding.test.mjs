import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DbcsEncoding } from '../dist/internal/dbcs-encoding.js';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';
import { PlcTagString, PlcTagStringArray, ItemAddress } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const tables = vectors.filter(v => v.kind === 'dbcsEncodingTable');
const units = value => Array.from({ length: value.length }, (_, i) => value.charCodeAt(i));

test('all 23 native DBCS/EUC-JP profiles match every C# UTF-16 code-unit encoder mapping', () => {
  assert.equal(tables.length, 23);
  for (const codePage of [10003, 10008, 50227, 51936, 51949]) assert.ok(tables.some(v => v.codePage === codePage), `enumeration-omitted profile:${codePage}`);
  for (const vector of tables) {
    const encoding = DbcsEncoding.getCodePage(vector.codePage), expected = Buffer.from(vector.encodeBase64, 'base64');
    for (let unit = 0; unit <= 65535; unit++) {
      const actual = encoding.getBytes(String.fromCharCode(unit)), packed = expected.readUInt16LE(unit * 2);
      assert.equal(actual.length, packed > 255 ? 2 : 1, `${vector.codePage}:${unit}`);
      assert.equal(actual.length === 2 ? (actual[0] << 8) | actual[1] : actual[0], packed, `${vector.codePage}:${unit}`);
    }
  }
});

test('all 23 native DBCS/EUC-JP profiles match direct C# decoding for every byte and byte pair', () => {
  for (const vector of tables) {
    const encoding = DbcsEncoding.getCodePage(vector.codePage), single = Buffer.from(vector.singleBase64, 'base64');
    const pairs = Buffer.from(vector.finalPairsBase64, 'base64'), lengths = Buffer.from(vector.finalLengthsBase64, 'base64');
    for (let byte = 0; byte <= 255; byte++) assert.equal(encoding.getString(Uint8Array.of(byte)), String.fromCharCode(single.readUInt16LE(byte * 2)));
    for (let pair = 0; pair <= 65535; pair++) {
      const packed = pairs.readUInt32LE(pair * 4);
      const expected = lengths[pair] === 2 ? String.fromCharCode(packed & 65535, packed >>> 16) : String.fromCharCode(packed & 65535);
      assert.equal(encoding.getString(Uint8Array.of(pair >>> 8, pair & 255)), expected, `${vector.codePage}:${pair}`);
    }
  }
});

test('DBCS aliases, mixed strings, invalid trails and truncated long input match C#', () => {
  const encoded = vectors.filter(v => v.kind === 'dbcsEncoding'), decoded = vectors.filter(v => v.kind === 'dbcsDecoding');
  assert.equal(encoded.length, 184); assert.equal(decoded.length, 989);
  for (const vector of encoded) {
    const encoding = DbcsEncoding.getCodePage(vector.codePage), input = String.fromCharCode(...vector.units);
    const bytes = encoding.getBytes(input); assert.equal(bytes.toString('hex'), vector.hex, vector.name);
    assert.deepEqual(units(encoding.getString(bytes)), vector.decodedUnits, vector.name);
    const table = tables.find(v => v.codePage === vector.codePage);
    for (const alias of table.aliases) {
      assert.equal(encodeText(input, alias.toUpperCase()).toString('hex'), vector.hex, alias);
      assert.deepEqual(units(decodeText(bytes, alias)), vector.decodedUnits, alias);
    }
  }
  for (const vector of decoded) assert.deepEqual(units(DbcsEncoding.getCodePage(vector.codePage).getString(Buffer.from(vector.hex, 'hex'))), vector.units, `${vector.codePage}:${vector.hex}`);
  const euc = DbcsEncoding.getEncoding('euc-jp'); assert.ok(euc);
  assert.equal(euc, DbcsEncoding.getCodePage(51932), 'euc-jp must resolve to 51932, preserving the distinct 20932 profile');
  assert.notEqual(euc, DbcsEncoding.getCodePage(20932));
});

test('DBCS string tags preserve encoded byte lengths, fixed storage and decoded text', () => {
  for (const table of tables.filter(v => v.aliases.length)) {
    const vector = vectors.find(v => v.kind === 'dbcsEncoding' && v.codePage === table.codePage && v.units.length > 10);
    const input = String.fromCharCode(...vector.units), expected = Buffer.from(vector.hex, 'hex');
    const tag = new PlcTagString('Test', new ItemAddress(), 123, 64); tag.setStringEncoding(table.aliases[0]); tag.value = input;
    const wire = tag.getWriteValue(), bytes = wire.getValue();
    assert.equal(bytes.length, 66); assert.equal(bytes[1], expected.length);
    assert.deepEqual(Buffer.from(bytes.slice(2, 2 + expected.length)), expected);
    tag.processReadResult(wire, 0n); assert.deepEqual(units(tag.value), vector.decodedUnits);
    const array = new PlcTagStringArray('Test', new ItemAddress(), 123, 64); array.setStringEncoding(table.aliases[0]); array.value = [input, input];
    const arrayWire = array.getWriteValue(); assert.equal(arrayWire.getValue().length, 132);
    array.processReadResult(arrayWire, 0n); assert.deepEqual(array.value.map(units), [vector.decodedUnits, vector.decodedUnits]);
  }
});

test('public EUC-JP retains C# kana, 0x8F fallback and byte-based STRING limits', () => {
  assert.equal(encodeText('ｶﾀｶﾅ', 'euc-jp').toString('hex'), '8eb68ec08eb68ec5');
  const cases = vectors.filter(v => v.kind === 'dbcsDecoding' && v.codePage === 51932 && ['8ea18eb6', '8fa1a141', 'a18eb6a1a1'].includes(v.hex));
  assert.equal(cases.length, 3);
  for (const vector of cases) assert.deepEqual(units(decodeText(Buffer.from(vector.hex, 'hex'), 'euc-jp')), vector.units);
  const tag = new PlcTagString('Test', new ItemAddress(), 123, 8); tag.setStringEncoding('euc-jp'); tag.value = 'ｶﾀｶﾅ';
  assert.deepEqual(tag.getWriteValue().getValue(), [8, 8, 0x8e, 0xb6, 0x8e, 0xc0, 0x8e, 0xb6, 0x8e, 0xc5]);
  tag.processReadResult(tag.getWriteValue(), 0n); assert.equal(tag.value, 'ｶﾀｶﾅ');
  assert.throws(() => { tag.value = 'ｶﾀｶﾅｶ'; }, { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
  assert.equal(tag.value, 'ｶﾀｶﾅ');
});
