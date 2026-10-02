import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7p, Reader, Writer } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const objectSnapshot = value => value === null ? null : {
  relationId: value.relationId, classId: value.classId, classFlags: value.classFlags, attributeId: value.attributeId,
  attributes: [...value.attributes].map(([id, value]) => { const bytes = new Writer(); value.serialize(bytes); return { id, hex: bytes.build().toString('hex') }; }),
  objects: value.getObjects().map(objectSnapshot),
};
test('S7p object/list parsing matches actual C# structure, counts, termination and truncated cursors', () => {
  const cases = vectors.filter(v => v.kind === 's7pObject'); assert.ok(cases.length > 90);
  for (const vector of cases) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    const decode = () => vector.mode === 'list' ? S7p.decodeObjectList(reader) : S7p.decodeObject(reader, null, vector.mode === 'objectAsList');
    if (vector.failure) assert.throws(decode, error => /^(Object|Truncated)/.test(vector.failure) ? error.message === vector.failure : true);
    else {
      const result = decode(); assert.equal(result.length, vector.length, vector.mode + '/' + vector.hex);
      assert.deepEqual(vector.mode === 'list' ? result.value.map(objectSnapshot) : objectSnapshot(result.value), vector.decoded);
    }
    assert.equal(reader.offset, vector.position, vector.mode + '/' + vector.hex + '/' + vector.failure);
  }
  const qualifier = vectors.find(v => v.kind === 's7pQualifier'); assert.ok(qualifier);
  const writer = new Writer(); assert.equal(S7p.encodeObjectQualifier(writer), qualifier.length);
  assert.equal(writer.build().toString('hex'), qualifier.hex);
});
test('S7p VLQ decoders match C# wrapping, continuation limits, truncation diagnostics and consumption', () => {
  const cases = vectors.filter(v => v.kind === 's7pVlq'); assert.equal(cases.length, 848);
  for (const vector of cases) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    const decode = () => S7p[vector.method[0].toLowerCase() + vector.method.slice(1)](reader);
    if (vector.message) assert.throws(decode, error => error.message === vector.message && error.name === vector.errorType);
    else { const decoded = decode(); assert.equal(decoded.length, vector.length); assert.equal(String(decoded.value), vector.value); }
    assert.equal(reader.offset, vector.position, vector.method + '/' + vector.hex);
    const facade = new Reader(Buffer.from(vector.hex, 'hex'));
    const decodeFacade = () => facade.vlq(vector.method.includes('64') ? 64 : 32, !vector.method.includes('UInt'));
    if (vector.message) assert.throws(decodeFacade, error => error.message === vector.message && error.name === vector.errorType);
    else assert.equal(String(decodeFacade()), vector.value);
    assert.equal(facade.offset, vector.position);
  }
});
test('S7p VLQ encoders retain C# bytes and counts across signed/unsigned boundary and random vectors', () => {
  const cases = vectors.filter(v => /^[ui](32|64)$/.test(v.kind)); assert.ok(cases.length > 1000);
  for (const vector of cases) {
    const writer = new Writer(), bits = vector.kind.slice(1), signed = vector.kind[0] === 'i';
    const count = S7p[`encode${signed ? 'Int' : 'UInt'}${bits}Vlq`](writer, bits === '64' ? BigInt(vector.input) : Number(vector.input));
    assert.equal(writer.build().toString('hex'), vector.hex); assert.equal(count, vector.hex.length / 2);
  }
});
test('S7p fixed encoders and frame headers match C# boundaries and byte counts', () => {
  const cases = vectors.filter(v => v.kind === 's7pEncodeFixed'); assert.equal(cases.length, 31);
  for (const vector of cases) {
    const value = vector.inputBits ? (vector.method === 'EncodeFloat' ? Buffer.from(vector.inputBits, 'hex').readFloatLE() : Buffer.from(vector.inputBits, 'hex').readDoubleLE())
      : vector.method === 'EncodeWString' ? vector.input : /Int64$/.test(vector.method) ? BigInt(vector.input) : Number(vector.input);
    const writer = new Writer();
    const count = S7p[vector.method[0].toLowerCase() + vector.method.slice(1)](writer, value);
    assert.equal(writer.build().toString('hex'), vector.hex, vector.method + '/' + vector.input); assert.equal(count, vector.length);
  }
  const headers = vectors.filter(v => v.kind === 's7pHeader'); assert.equal(headers.length, 6);
  for (const vector of headers) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    assert.deepEqual(S7p.decodeHeader(reader), { length: vector.length, version: vector.version, payloadLength: vector.payloadLength });
    assert.equal(reader.offset, vector.position);
    if (vector.length) { const writer = new Writer(); assert.equal(S7p.encodeHeader(writer, vector.version, vector.payloadLength), 4);
      assert.equal(writer.build().toString('hex'), '72031234'); }
  }
});
test('S7p fixed decoders match C# short-read values, byte counts and stream positions', () => {
  const cases = vectors.filter(v => v.kind === 's7pFixed'); assert.equal(cases.length, 396);
  for (const vector of cases) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    const result = S7p[vector.method[0].toLowerCase() + vector.method.slice(1)](reader);
    let value;
    if (vector.method === 'DecodeFloat' || vector.method === 'DecodeDouble') {
      const bytes = Buffer.alloc(vector.method === 'DecodeFloat' ? 4 : 8);
      if (vector.method === 'DecodeFloat') bytes.writeFloatLE(result.value); else bytes.writeDoubleLE(result.value);
      value = bytes.toString('hex');
    } else value = String(result.value);
    assert.equal(value, vector.value, vector.method + '/' + vector.hex);
    assert.equal(result.length, vector.length); assert.equal(reader.offset, vector.position);
  }
});
test('S7p string and octet decoders retain C# incomplete/empty buffer semantics and copy octets', () => {
  const cases = vectors.filter(v => v.kind === 's7pBuffer'); assert.equal(cases.length, 48);
  for (const vector of cases) {
    const reader = new Reader(Buffer.from(vector.hex, 'hex'));
    const result = S7p[vector.method[0].toLowerCase() + vector.method.slice(1)](reader, vector.requestedLength);
    assert.equal(Buffer.isBuffer(result.value) ? result.value.toString('hex') : result.value, vector.value);
    assert.equal(result.length, vector.length); assert.equal(reader.offset, vector.position);
    if (Buffer.isBuffer(result.value)) { const copy = Buffer.from(result.value); reader.buffer.fill(0); assert.deepEqual(result.value, copy); }
  }
});
