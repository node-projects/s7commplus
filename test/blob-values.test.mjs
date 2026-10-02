import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { encodeScalar } from '../dist/values.js';

test('blob classes match C# inbound and outbound formats separately', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'blobClass');
  assert.equal(vectors.length, 128);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const value = driver.PValue.deserialize(reader, vector.fixedWidth);
    assert.ok(value instanceof driver[vector.input]);
    assert.equal(reader.remaining, 0);
    assert.equal(value.flags, vector.flags);
    assert.equal(value.toString(), vector.diagnostic);
    const writer = new driver.Writer();
    assert.equal(value.serialize(writer), vector.length);
    assert.equal(writer.build().toString('hex'), vector.encoded);
  }
});
test('blob constructors copy payloads and collection entries as C# does', () => {
  const bytes = Buffer.from([1, 2]);
  const blob = new driver.ValueBlob(1, bytes);
  bytes[0] = 99;
  assert.deepEqual([...blob.getValue()], [1, 2]);
  const source = [blob];
  const array = new driver.ValueBlobArray(source);
  source.pop();
  assert.equal(array.getValue()[0], blob);
  const entry = new driver.BlobEntry(1, bytes);
  const sparse = new driver.ValueBlobSparseArray(new Map([[1, entry]]));
  entry.blobRootId = 7;
  bytes[1] = 98;
  assert.equal(sparse.getValue().get(1).blobRootId, 1);
  assert.equal(sparse.getValue().get(1).value[1], 98);
});

test('compact blob reads retain native inbound payloads, typed metadata and C# outbound headers', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'blobClass');
  assert.equal(vectors.length, 128);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const output = driver.decodeValue(reader, vector.fixedWidth);
    assert.ok(output instanceof driver[vector.input], vector.input);
    assert.equal(reader.remaining, 0);
    assert.equal(output.flags, vector.flags);
    assert.equal(output.toString(), vector.diagnostic);
    const writer = driver.encodeValue(output);
    assert.equal(writer.length, vector.length);
    assert.equal(writer.build().toString('hex'), vector.encoded);
  }
});

test('compact blob DTO serialization matches actual C# outbound bytes including incoming array flags and typed roots', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'blobClass');
  assert.equal(vectors.length, 128);
  for (const vector of vectors) {
    const decoded = driver.PValue.deserialize(new driver.Reader(Buffer.from(vector.hex, 'hex')), vector.fixedWidth);
    const dto = driver.value(decoded.type, decoded.value, decoded.flags);
    const writer = driver.encodeValue(dto);
    assert.equal(writer.length, vector.length);
    assert.equal(writer.build().toString('hex'), vector.encoded, `${vector.input}/${vector.flags}/${vector.hex}`);
    if (decoded instanceof driver.ValueBlob && decoded.blobRootId > 1) {
      // Outbound serialization does not validate or emit the inbound-only fields.
      for (const blobType of [undefined, 0, 2, 3, 255]) {
        const item = { ...dto.value, blobType, reserved: 0xffffffffffffffffn };
        assert.equal(driver.encodeValue(driver.value(dto.type, item, dto.flags)).build().toString('hex'), vector.encoded);
        const scalarWriter = new driver.Writer(); encodeScalar(dto.type, item, scalarWriter);
        assert.equal(scalarWriter.build().toString('hex'), vector.encoded.slice(4));
      }
    }
  }
});
test('blob decoders reject unsupported types and duplicate keys while retaining C# short-octet defaults', () => {
  const type = driver.Datatype.Blob;
  const unsupported = new driver.Writer().u8(0).u8(type).vlq(2).u64(0n).u8(0);
  assert.throws(() => driver.PValue.deserialize(new driver.Reader(unsupported.build())), /Unsupported S7CommPlus blob type/);
  const truncated = new driver.Writer().u8(0).u8(type).vlq(0).vlq(3).u8(1);
  const reader = new driver.Reader(truncated.build());
  assert.equal(driver.PValue.deserialize(reader).getValue().length, 0);
  assert.equal(reader.remaining, 1);
  const duplicate = new driver.Writer().u8(0x40).u8(type).vlq(1).vlq(0).vlq(0).vlq(1).vlq(0).vlq(0).u8(0);
  assert.throws(() => driver.PValue.deserialize(new driver.Reader(duplicate.build())), { name: 'ArgumentException', message: 'An item with the same key has already been added. Key: 1' });
});
