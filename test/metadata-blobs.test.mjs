import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { S7CommPlusMetadataService as Service, ValueBlob, ValueBlobSparseArray, BlobEntry,
  ValueTimestamp, ValueULInt, ValueUDInt, ValueUInt, ValueUSInt, ValueLWord, ValueDWord, ValueWord, ValueByte, ValueDInt, ValueWString } from '../dist/index.js';
const compressed = text => Buffer.concat([Buffer.alloc(4), deflateSync(Buffer.from(text))]);
test('metadata blob helpers sort sparse keys, skip empty entries and retain payload ownership', () => {
  const later = new BlobEntry(0, compressed('later')), first = new BlobEntry(0, compressed('first'));
  const sparse = new ValueBlobSparseArray(new Map([[99, later], [2, first], [1, new BlobEntry()]]));
  assert.equal(Service.getFirstBlobBytes(sparse), first.value);
  assert.equal(Service.decompressFirstBlob(sparse), 'first');
  const scalar = new ValueBlob(0, compressed('scalar Grüße'));
  assert.equal(Service.getFirstBlobBytes(scalar), scalar.getValue());
  assert.equal(Service.decompressBlob(scalar), 'scalar Grüße');
  for (const value of [null, new ValueDInt(1), new ValueBlob(0, null), new ValueBlobSparseArray(new Map())]) {
    assert.equal(Service.decompressFirstBlob(value), ''); assert.equal(Service.getFirstBlobBytes(value).length, 0);
  }
});
test('optional block decompression suppresses bad streams but preserves invalid-offset errors', () => {
  const invalid = new ValueBlob(0, Buffer.alloc(16, 255));
  assert.throws(() => Service.decompressFirstBlob(invalid));
  assert.equal(Service.tryDecompressFirstBlob(invalid), '');
  for (const length of [1, 2, 3, 4]) assert.throws(() => Service.tryDecompressFirstBlob(new ValueBlob(0, Buffer.alloc(length))), RangeError);
  assert.equal(Service.tryDecompressFirstBlob(new ValueBlob(0, compressed('valid'))), 'valid');
});
test('metadata descriptions preserve unsigned 64-bit integers and diagnostic fallback', () => {
  for (const value of [new ValueTimestamp(0xffffffffffffffffn), new ValueULInt(0xffffffffffffffffn), new ValueLWord(0xffffffffffffffffn),
    new ValueUDInt(0xffffffff), new ValueUInt(65535), new ValueUSInt(255), new ValueDWord(0xffffffff), new ValueWord(65535), new ValueByte(255)]) {
    assert.equal(Service.tryGetUInt64(value), BigInt(value.getValue()));
    assert.equal(Service.describeValue(value), String(value.getValue()));
  }
  for (const value of [new ValueDInt(-1), new ValueWString('hello')]) {
    assert.equal(Service.tryGetUInt64(value), null); assert.equal(Service.describeValue(value), value.toString());
  }
  assert.equal(Service.describeValue(null), '');
  assert.equal(Service.toBigEndianBytes(0x0123456789abcdefn).toString('hex'), '0123456789abcdef');
});
