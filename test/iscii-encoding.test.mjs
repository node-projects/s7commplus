import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { IsciiEncoding } from '../dist/internal/iscii-encoding.js';
import { encodeText, decodeText } from '../dist/internal/text-encoding.js';
import { PlcTagString, PlcTagStringArray, ItemAddress } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const profiles = vectors.filter(v => v.kind === 'isciiProfile');
const units = value => Array.from({ length: value.length }, (_, i) => value.charCodeAt(i));
test('all ten ISCII encoders match every C# UTF-16 input and default-script restoration', () => {
  assert.equal(profiles.length, 10);
  for (const profile of profiles) {
    const encoding = IsciiEncoding.getCodePage(profile.codePage), hash = createHash('sha256');
    for (let unit = 0; unit < 65536; unit++) hash.update(encoding.getBytes(String.fromCharCode(unit)));
    assert.equal(hash.digest('base64'), profile.encodeHash, `${profile.codePage}`);
  }
});
test('all ten ISCII decoders match direct C# decoding of every byte pair', () => {
  for (const profile of profiles) {
    const encoding = IsciiEncoding.getCodePage(profile.codePage), pairs = Buffer.from(profile.pairsBase64, 'base64'), lengths = Buffer.from(profile.lengthsBase64, 'base64');
    for (let pair = 0; pair < 65536; pair++) {
      const packed = pairs.readUInt32LE(pair * 4), length = lengths[pair];
      const expected = length === 0 ? '' : length === 1 ? String.fromCharCode(packed & 65535) : String.fromCharCode(packed & 65535, packed >>> 16);
      assert.equal(encoding.getString(Uint8Array.of(pair >>> 8, pair & 255)), expected, `${profile.codePage}:${pair.toString(16)}`);
    }
  }
});
test('ISCII script switches, combinations, joiners, surrogates and malformed prefixes match C#', () => {
  const encoded = vectors.filter(v => v.kind === 'isciiEncoding'), decoded = vectors.filter(v => v.kind === 'isciiDecoding');
  assert.equal(encoded.length, 2110); assert.equal(decoded.length, 47010);
  for (const vector of encoded) {
    const encoding = IsciiEncoding.getCodePage(vector.codePage), input = String.fromCharCode(...vector.units), bytes = encoding.getBytes(input);
    assert.equal(bytes.toString('hex'), vector.hex, `${vector.codePage}`);
    assert.deepEqual(units(encoding.getString(bytes)), vector.decodedUnits);
    for (const alias of profiles.find(v => v.codePage === vector.codePage).aliases) {
      assert.equal(encodeText(input, alias.toUpperCase()).toString('hex'), vector.hex);
      assert.deepEqual(units(decodeText(bytes, alias)), vector.decodedUnits);
    }
  }
  for (const vector of decoded) assert.deepEqual(units(IsciiEncoding.getCodePage(vector.codePage).getString(Buffer.from(vector.hex, 'hex'))), vector.units, `${vector.codePage}:${vector.hex}`);
});
test('ISCII STRING scalar/array storage counts script selection and combination bytes', () => {
  for (const profile of profiles) {
    const vector = vectors.find(v => v.kind === 'isciiEncoding' && v.codePage === profile.codePage && v.units.length > 10);
    const input = String.fromCharCode(...vector.units), expected = Buffer.from(vector.hex, 'hex'), alias = profile.aliases[0];
    const tag = new PlcTagString('Test', new ItemAddress(), 123, 254); tag.setStringEncoding(alias); tag.value = input;
    const wire = tag.getWriteValue(), bytes = wire.getValue(); assert.equal(bytes.length, 256); assert.equal(bytes[1], expected.length);
    assert.deepEqual(Buffer.from(bytes.slice(2, 2 + expected.length)), expected);
    tag.processReadResult(wire, 0n); assert.deepEqual(units(tag.value), vector.decodedUnits);
    const array = new PlcTagStringArray('Test', new ItemAddress(), 123, 254); array.setStringEncoding(alias); array.value = [input, input];
    const arrayWire = array.getWriteValue(); assert.equal(arrayWire.getValue().length, 512);
    array.processReadResult(arrayWire, 0n); assert.deepEqual(array.value.map(units), [vector.decodedUnits, vector.decodedUnits]);
    const short = new PlcTagString('Short', new ItemAddress(), 123, 2); short.setStringEncoding(alias);
    assert.throws(() => { short.value = 'अত'; }, { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
  }
});
