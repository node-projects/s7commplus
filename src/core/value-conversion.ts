// Compatibility conversion while the public client migrates to the C# value hierarchy.
import { Reader, ProtocolError } from '../binary.js';
import { Datatype } from '../constants.js';
import { encodeValue, type PValue as WireValue, type BlobValue, type StructValue } from '../values.js';
import { PValue } from './p-value.js';
import { ValueBlob, ValueBlobArray, ValueBlobSparseArray, BlobEntry } from './blob-values.js';
import { ValueStruct, ValueStructArray } from './struct-values.js';
import { ValueByteArray } from './primitive-values.js';
import './descriptor-values.js';
import './time-values.js';

/** Preserve native class instances; snapshot compatibility wire values as native classes. */
export function toProtocolValue(value: WireValue, depth = 0): PValue {
  if (value instanceof PValue) return value;
  const flags = value.flags ?? 0;
  if (value.type === Datatype.Blob) {
    const blob = (data: BlobValue, elementFlags: number): ValueBlob => {
      const result = new ValueBlob(data.rootId, data.data, elementFlags);
      result.hasBlobType = data.blobType !== undefined;
      result.blobType = data.blobType ?? 0;
      return result;
    };
    if (flags & 0x30) {
      if (!Array.isArray(value.value)) throw new TypeError('Blob array required');
      return new ValueBlobArray((value.value as BlobValue[]).map(v => blob(v, v.flags ?? 0)), flags);
    }
    if (flags & 0x40) {
      if (!(value.value instanceof Map)) throw new TypeError('Sparse blob map required');
      return new ValueBlobSparseArray(new Map([...value.value as Map<number, BlobValue>]
        .map(([id, v]) => [id, new BlobEntry(v.rootId, v.data)])), flags);
    }
    return blob(value.value as BlobValue, flags);
  }
  if (value.type === Datatype.Struct) {
    const struct = (data: StructValue, elementFlags: number): ValueStruct => {
      const result = new ValueStruct(data.typeId, elementFlags);
      result.packedStructInterfaceTimestamp = data.timestamp ?? 0n;
      result.packedStructTransportFlags = data.transportFlags ?? 2;
      result.packedStructFirstCount = data.count ?? 0;
      if ((data.typeId > 0x90000000 && data.typeId < 0x9fffffff) || (data.typeId > 0x02000000 && data.typeId < 0x02ffffff)) {
        result.addStructElement(data.typeId, new ValueByteArray([...data.data ?? []]));
      } else {
        for (const [id, member] of data.elements ?? []) result.addStructElement(id, member === null ? null : toProtocolValue(member, depth + 1));
      }
      return result;
    };
    if (flags & 0x30) {
      if (!Array.isArray(value.value)) throw new TypeError('Struct array required');
      return new ValueStructArray((value.value as (StructValue | null)[]).map(v => v === null ? null : struct(v, flags)), flags);
    }
    if (flags & 0x40) throw new ProtocolError('Sparse structs are not supported by the C# driver');
    return struct(value.value as StructValue, flags);
  }
  // Scalar/primitive collection layouts are symmetric in C#. Blob and struct
  // construction above deliberately preserves their distinct outbound layouts.
  return PValue.deserialize(new Reader(encodeValue(value).build()));
}
