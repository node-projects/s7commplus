// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Datatype as D } from './constants.js';
import { Reader, Writer, ProtocolError } from './binary.js';
import { S7p } from './core/s7p.js';
import { PValue as NativePValue } from './core/p-value.js';
import { ValueStruct, ValueStructArray } from './core/struct-values.js';
import './core/blob-values.js';
import './core/descriptor-values.js';
import './core/time-values.js';
import { requireClrReference } from './internal/clr-reference.js';

export interface BlobValue { rootId: number; data: Buffer | null; blobType?: number; reserved?: bigint; flags?: number }
export interface StructValue {
  typeId: number;
  elements?: Map<number, PValue | null>;
  timestamp?: bigint;
  transportFlags?: number;
  count?: number;
  data?: Buffer;
}
export type ScalarValue = null | boolean | number | bigint | string | BlobValue | StructValue;
export interface PValue {
  type: number;
  flags?: number;
  value: ScalarValue | ScalarValue[] | Map<number, ScalarValue>;
}
export const value = (type: number, data: PValue['value'], flags = 0): PValue => ({ type, value: data, flags });
const packed = (id: number) => (id > 0x90000000 && id < 0x9fffffff) || (id > 0x02000000 && id < 0x02ffffff);

export function encodeValue(v: PValue, w = new Writer()): Writer {
  if (v instanceof NativePValue) { v.serialize(w); return w; }
  const flags = v.flags ?? 0;
  w.u8(flags).u8(v.type);
  if (flags & 0x30) {
    if (!Array.isArray(v.value)) throw new TypeError('Array value required');
    w.vlq(v.value.length);
    for (const item of v.value) {
      // Unlike other homogeneous arrays, blobs carry a full value header per element.
      if (v.type === D.Blob) {
        const blob = requireClrReference(item as BlobValue | null);
        w.u8(blob.flags ?? 0).u8(D.Blob);
        encodeScalar(D.Blob, blob, w);
      }
      else encodeScalar(v.type, item, w);
    }
  } else if (flags & 0x40) {
    if (!(v.value instanceof Map)) throw new TypeError('Sparse Map required');
    for (const [id, item] of v.value) {
      if (!id) throw new RangeError('Sparse key zero is reserved'); w.vlq(id);
      if (v.type === D.Blob) {
        const blob = item as BlobValue; w.vlq(blob.rootId);
        const data = requireClrReference(blob.data); w.vlq(data.length).bytes(data);
      } else encodeScalar(v.type, item, w);
    }
    w.u8(0);
  } else encodeScalar(v.type, v.value as ScalarValue, w);
  return w;
}

export function encodeScalar(type: number, v: ScalarValue, w: Writer): void {
  const n = v as number;
  switch (type) {
    case D.Null: return;
    case D.Bool: if (typeof v !== 'boolean') throw new TypeError('Boolean required'); w.u8(v ? 1 : 0); return;
    case D.USInt: case D.Byte: S7p.encodeByte(w, n); return;
    case D.UInt: case D.Word: S7p.encodeUInt16(w, n); return;
    case D.DWord: case D.RID: S7p.encodeUInt32(w, n); return;
    case D.UDInt: case D.AID: case D.Variant: case D.S7String: w.vlq(n); return;
    case D.ULInt: w.vlq(v as bigint, 64); return;
    case D.DInt: w.vlq(n, 32, true); return;
    case D.LInt: case D.Timespan: w.vlq(v as bigint, 64, true); return;
    case D.LWord: case D.Timestamp: S7p.encodeUInt64(w, v as bigint); return;
    case D.SInt: { const b = Buffer.alloc(1); b.writeInt8(n); w.bytes(b); return; }
    case D.Int: S7p.encodeInt16(w, n); return;
    case D.Real: S7p.encodeFloat(w, n); return;
    case D.LReal: S7p.encodeDouble(w, n); return;
    case D.WString: {
      if (v === null) throw Object.assign(new TypeError("Value cannot be null. (Parameter 'chars')"), { name: 'ArgumentNullException', paramName: 'chars' });
      const b = Buffer.from(v as string, 'utf8'); w.vlq(b.length).bytes(b); return;
    }
    case D.Blob: {
      // ValueBlob.Serialize emits root/length/payload, even when inbound
      // decoding retained a blob type. Array headers are emitted by the caller.
      const b = requireClrReference(v as BlobValue | null); w.vlq(b.rootId);
      const data = b.data ?? Buffer.alloc(0); w.vlq(data.length).bytes(data); return;
    }
    case D.Struct: {
      const s = v as StructValue; w.u32(s.typeId);
      if (packed(s.typeId)) {
        if (!s.data || s.timestamp === undefined) throw new TypeError('Packed struct requires data and timestamp');
        const flags = s.transportFlags ?? 2;
        w.u64(s.timestamp).vlq(flags).vlq(s.count ?? s.data.length);
        if (flags & 1024) w.vlq(s.data.length);
        else if (s.count !== undefined && s.count !== s.data.length) throw new RangeError('Packed struct count mismatch');
        w.bytes(s.data);
      } else {
        for (const [id, item] of s.elements ?? []) {
          if (!id) throw new RangeError('Struct key zero is reserved'); w.vlq(id);
          if (item === null) {
            const error = new TypeError('Object reference not set to an instance of an object.');
            error.name = 'NullReferenceException'; throw error;
          }
          encodeValue(item, w);
        }
        w.u8(0);
      }
      return;
    }
    default: throw new ProtocolError(`Unsupported datatype ${type}`);
  }
}

export function decodeValue(r: Reader, fixed = false, depth = 0): PValue {
  const decoded = NativePValue.deserialize(r, fixed);
  // Null counts need no element storage. Blob arrays have asymmetric inbound
  // and outbound layouts. Keep those classes and project other values as DTOs.
  if (decoded instanceof ValueStructArray || decoded.type === D.Blob || (decoded.type === D.Null && (decoded.flags & 0x30))) return decoded;
  return value(decoded.type, decoded.value, decoded.flags);
}

export function decodeScalar(type: number, r: Reader, fixed: boolean, depth: number): ScalarValue {
  const count = () => fixed ? S7p.decodeUInt32(r).value : r.count();
  switch (type) {
    case D.Null: return null;
    case D.Bool: return S7p.decodeByte(r).value !== 0;
    case D.USInt: case D.Byte: return S7p.decodeByte(r).value;
    case D.UInt: case D.Word: return S7p.decodeUInt16(r).value;
    case D.DWord: case D.RID: return S7p.decodeUInt32(r).value;
    case D.UDInt: case D.AID: case D.Variant: case D.S7String: return count();
    case D.ULInt: return fixed ? S7p.decodeUInt64(r).value : r.vlq(64);
    case D.DInt: return fixed ? S7p.decodeInt32(r).value : Number(r.vlq(32, true));
    case D.LInt: case D.Timespan: return fixed ? S7p.decodeInt64(r).value : r.vlq(64, true);
    case D.LWord: case D.Timestamp: return S7p.decodeUInt64(r).value;
    case D.SInt: return (S7p.decodeByte(r).value << 24) >> 24;
    case D.Int: return S7p.decodeInt16(r).value;
    case D.Real: return S7p.decodeFloat(r).value;
    case D.LReal: return S7p.decodeDouble(r).value;
    case D.WString: return S7p.decodeWString(r, count() | 0).value;
    case D.Blob: {
      const rootId = count();
      let reserved: bigint | undefined, blobType: number | undefined;
      if (rootId > 1) { reserved = r.u64(); blobType = r.u8(); if (blobType !== 2 && blobType !== 3) throw new ProtocolError('Unsupported blob type'); }
      return { rootId, data: Buffer.from(r.bytes(count())), ...(rootId > 1 ? { reserved, blobType } : {}) };
    }
    case D.Struct: {
      return ValueStruct.deserialize(r, 0, fixed).value;
    }
    default: throw new ProtocolError(`Unsupported datatype ${type} at ${r.offset}`);
  }
}
