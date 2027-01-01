// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer, ProtocolError } from '../binary.js';
import { Datatype } from '../constants.js';
import type { BlobValue } from '../values.js';
import { PValue, valueDecoders } from './p-value.js';
import { S7p } from './s7p.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { emptyByteArray } from '../internal/empty-byte-array.js';
import { StructValueMap } from '../internal/struct-value-map.js';

const invalidData = (message: string) => Object.assign(new ProtocolError(message), { name: 'InvalidDataException' });
const hex = (bytes: Buffer): string => [...bytes].map(b => b.toString(16).toUpperCase().padStart(2, '0')).join('-');
function numericFlags(flags: number | boolean): number {
  if (typeof flags !== 'number') throw new TypeError('Payload decoding requires numeric flags');
  return flags;
}

export class ValueBlob extends PValue {
  readonly type = Datatype.Blob;
  private data: Buffer;
  hasBlobType = false;
  blobType = 0;
  constructor(public blobRootId: number, value: Uint8Array | null, flags = 0) {
    super(flags);
    this.data = value === null ? emptyByteArray : Buffer.from(value);
  }
  get value(): BlobValue & { data: Buffer } {
    return { rootId: this.blobRootId, data: this.data,
      ...(this.hasBlobType ? { blobType: this.blobType, reserved: 0n } : {}) };
  }
  getValue(): Buffer { return this.data; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    // Match the C# outbound format: incoming typed-blob metadata is not emitted.
    buffer.u8(this.flags).u8(this.type).vlq(this.blobRootId).vlq(this.data.length).bytes(this.data);
    return buffer.length - start;
  }
  toString(): string {
    return '<Value type="Blob" BlobRootId="' + this.blobRootId + '"'
      + (this.hasBlobType ? ' BlobType="' + this.blobType + '"' : '') + '>' + hex(this.data) + '</Value>';
  }
  private static readMembers(buffer: Reader, disableVlq: boolean): Buffer {
    const start = buffer.offset;
    for (;;) {
      const keyPosition = buffer.offset;
      if (disableVlq && buffer.remaining < 4) throw invalidData('Missing BLOB member key.');
      const key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
      if (key === 0) return buffer.buffer.subarray(start, keyPosition);
      PValue.deserialize(buffer, disableVlq);
    }
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueBlob {
    const datatypeFlags = numericFlags(flags);
    const blobRootId = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    let hasBlobType = false, blobType = 0;
    if (blobRootId > 1) {
      hasBlobType = true;
      if (!S7p.decodeUInt64(buffer).length) throw invalidData('Missing type-safe BLOB timestamp.');
      if (disableVlq && !buffer.remaining) throw invalidData('Missing BLOB type.');
      blobType = disableVlq ? buffer.u8() : buffer.count();
      if (blobType === 0) {
        const blob = new ValueBlob(blobRootId, ValueBlob.readMembers(buffer, disableVlq), datatypeFlags);
        blob.hasBlobType = true;
        return blob;
      }
      if (blobType !== 2 && blobType !== 3 && blobType !== 0x83) throw Object.assign(new ProtocolError(
        `Unsupported S7CommPlus blob type 0x${blobType.toString(16).toUpperCase().padStart(2, '0')} for root id 0x${blobRootId.toString(16).toUpperCase().padStart(8, '0')} at PDU offset ${buffer.offset} of ${buffer.buffer.length}.`), { name: 'NotSupportedException' });
    }
    const blobSize = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    if (blobSize > 0x7fffffff || blobSize > buffer.remaining) throw invalidData('Truncated BLOB payload.');
    const blob = new ValueBlob(blobRootId, blobSize ? buffer.bytes(blobSize) : null, datatypeFlags);
    blob.hasBlobType = hasBlobType;
    blob.blobType = blobType;
    return blob;
  }
}

export class ValueBlobArray extends PValue {
  readonly type = Datatype.Blob;
  private values: (ValueBlob | null)[] | null;
  constructor(values: (ValueBlob | null)[] | null, flags = 0x20) { super(flags); this.values = values === null ? null : [...values]; }
  get value(): (BlobValue | null)[] | null { return this.values?.map(v => v === null ? null : ({ ...v.value, flags: v.flags })) ?? null; }
  getValue(): (ValueBlob | null)[] | null { return this.values; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.values);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) requireClrReference(values[i]).serialize(buffer);
    return buffer.length - start;
  }
  toString(): string {
    const values = requireClrReference(this.values);
    let text = '<Value type ="ValueBlobArray" size="' + values.length + '">';
    for (const value of values) text += '<Value>' + (value === null ? '' : value.toString()) + '</Value>';
    return text + '</Value>';
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x20, disableVlq = false): ValueBlobArray {
    const datatypeFlags = numericFlags(flags);
    if (disableVlq && buffer.remaining < 4) throw invalidData('Missing BLOB array count.');
    const count = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    // Every element needs at least a root ID and a length.
    if (count > buffer.remaining / (disableVlq ? 8 : 2)) throw invalidData('BLOB array count exceeds the remaining payload.');
    const values: ValueBlob[] = [];
    // C# inbound arrays carry bare blob payloads; outbound serialization includes headers.
    for (let i = 0; i < count; i++) values.push(ValueBlob.deserialize(buffer, datatypeFlags, disableVlq));
    return new ValueBlobArray(values, datatypeFlags);
  }
}

export class BlobEntry {
  constructor(public blobRootId = 0, public value: Buffer | null = null) {}
}

export class ValueBlobSparseArray extends PValue {
  static readonly BlobEntry = BlobEntry;
  readonly type = Datatype.Blob;
  private entries: Map<number, BlobEntry> | null;
  constructor(values: Map<number, BlobEntry> | null, flags = 0x40) {
    super(flags);
    // C# copies the dictionary's value-type entries but shares their byte arrays.
    this.entries = values === null ? null : new StructValueMap(entry => new BlobEntry(entry.blobRootId, entry.value), values);
  }
  get value(): Map<number, BlobValue> | null {
    return this.entries === null ? null : new Map([...this.entries].map(([key, entry]) => [key, { rootId: entry.blobRootId, data: entry.value }]));
  }
  getValue(): Map<number, BlobEntry> | null { return this.entries; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    for (const [key, entry] of requireClrReference(this.entries)) {
      buffer.vlq(key).vlq(entry.blobRootId);
      const bytes = requireClrReference(entry.value);
      buffer.vlq(bytes.length).bytes(bytes);
    }
    buffer.u8(0);
    return buffer.length - start;
  }
  toString(): string {
    let text = '<Value type="BlobSparseArray">';
    for (const [key, entry] of requireClrReference(this.entries))
      text += '<Value key="' + key + '" BlobRootId="' + entry.blobRootId + '">' + (entry.value === null ? '' : hex(entry.value)) + '</Value>';
    return text + '</Value>';
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x40, disableVlq = false): ValueBlobSparseArray {
    const datatypeFlags = numericFlags(flags), values = new Map<number, BlobEntry>();
    for (;;) {
      if (disableVlq && buffer.remaining < 4) throw invalidData('Missing sparse BLOB key.');
      const key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
      if (key === 0) break;
      if (values.has(key)) throw invalidData(`Duplicate sparse BLOB key ${key}.`);
      const blob = ValueBlob.deserialize(buffer, datatypeFlags, disableVlq);
      values.set(key, new BlobEntry(blob.blobRootId, blob.getValue()));
    }
    return new ValueBlobSparseArray(values, datatypeFlags);
  }
}
valueDecoders.set(Datatype.Blob + ':scalar', ValueBlob.deserialize);
valueDecoders.set(Datatype.Blob + ':array', ValueBlobArray.deserialize);
valueDecoders.set(Datatype.Blob + ':sparse', ValueBlobSparseArray.deserialize);
