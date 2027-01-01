import assert from 'node:assert/strict';
import { Reader, Datatype, decodeValue, value } from '../dist/index.js';

export function serializerValue(vector) {
  const bytes = Buffer.from(vector.hex, 'hex');
  // Mirror Program.cs. A typed sparse root needs timestamp and type on input,
  // but C# serializes only root, length and bytes on output.
  if (vector.input === 'BlobSparse') return value(Datatype.Blob, new Map([
    [1, { rootId: 14, data: Buffer.from([1, 2, 3]) }],
    [5, { rootId: 0, data: Buffer.alloc(0) }]
  ]), 0x40);
  if (vector.blobElements !== null) return value(Datatype.Blob, vector.blobElements.map(blob => ({
    rootId: blob.rootId, data: Buffer.from(blob.dataHex, 'hex'), flags: blob.flags
  })), bytes[0]);
  const reader = new Reader(bytes);
  const decoded = decodeValue(reader);
  assert.equal(reader.remaining, 0, vector.input);
  return decoded;
}
