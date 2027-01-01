import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';
import { PlcTagString, PlcTagStringArray, ItemAddress } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const table = vectors.find(v => v.kind === 'hzEncodingTable');
const units = value => Array.from({ length: value.length }, (_, i) => value.charCodeAt(i));
test('HZ matches every C# UTF-16 encoder and all byte pairs in both ASCII and Chinese modes', () => {
  assert.ok(table); const hash = createHash('sha256');
  for (let unit = 0; unit < 65536; unit++) hash.update(encodeText(String.fromCharCode(unit), 'hz-gb-2312'));
  assert.equal(hash.digest('base64'), table.encodeHash);
  const tables = vectors.filter(v => v.kind === 'hzPairTable'); assert.equal(tables.length, 2);
  for (const vector of tables) {
    const prefix = Buffer.from(vector.prefix), pairs = Buffer.from(vector.pairsBase64, 'base64'), lengths = Buffer.from(vector.lengthsBase64, 'base64');
    for (let pair = 0; pair < 65536; pair++) {
      const data = Buffer.concat([prefix, Buffer.from([pair >>> 8, pair & 255])]);
      const packed = pairs.readUInt32LE(pair * 4);
      const expected = lengths[pair] === 0 ? '' : lengths[pair] === 1 ? String.fromCharCode(packed & 65535) : String.fromCharCode(packed & 65535, packed >>> 16);
      assert.equal(decodeText(data, 'hz-gb-2312'), expected, `${vector.prefix}:${pair.toString(16)}`);
    }
  }
});
test('HZ mixed mode strings, best-fit fallback, surrogates and malformed prefixes match actual C#', () => {
  const encoded = vectors.filter(v => v.kind === 'hzEncoding'), decoded = vectors.filter(v => v.kind === 'hzDecoding');
  assert.equal(encoded.length, 512); assert.equal(decoded.length, 14978);
  for (const vector of encoded) for (const alias of table.aliases) {
    const bytes = encodeText(String.fromCharCode(...vector.units), alias.toUpperCase());
    assert.equal(bytes.toString('hex'), vector.hex, alias);
    assert.deepEqual(units(decodeText(bytes, alias)), vector.decodedUnits, alias);
  }
  for (const vector of decoded) assert.deepEqual(units(decodeText(Buffer.from(vector.hex, 'hex'), 'hz-gb-2312')), vector.units, vector.hex);
});
test('HZ scalar and array STRING tags include mode/escape bytes in fixed storage limits', () => {
  const vector = vectors.find(v => v.kind === 'hzEncoding' && v.units.length > 10);
  const input = String.fromCharCode(...vector.units), expected = Buffer.from(vector.hex, 'hex');
  const tag = new PlcTagString('Test', new ItemAddress(), 123, 64); tag.setStringEncoding('hz-gb-2312'); tag.value = input;
  const wire = tag.getWriteValue(), bytes = wire.getValue();
  assert.equal(bytes.length, 66); assert.equal(bytes[1], expected.length);
  assert.deepEqual(Buffer.from(bytes.slice(2, 2 + expected.length)), expected);
  tag.processReadResult(wire, 0n); assert.deepEqual(units(tag.value), vector.decodedUnits);
  const array = new PlcTagStringArray('Test', new ItemAddress(), 123, 64); array.setStringEncoding('hz-gb-2312'); array.value = [input, input];
  const arrayWire = array.getWriteValue(); assert.equal(arrayWire.getValue().length, 132);
  array.processReadResult(arrayWire, 0n); assert.deepEqual(array.value.map(units), [vector.decodedUnits, vector.decodedUnits]);
  const short = new PlcTagString('Short', new ItemAddress(), 123, 5); short.setStringEncoding('hz-gb-2312');
  assert.throws(() => { short.value = '中'; }, { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
  short.value = '~'; assert.equal(short.getWriteValue().getValue()[1], 2);
});
