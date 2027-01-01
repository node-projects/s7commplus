// Port of Core/PTagDescription.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader } from '../binary.js';
import { Datatype, ElementID } from '../constants.js';
import { S7p } from './s7p.js';
import { PVartypeListElement } from './p-vartype-list.js';
import {
  OffsetInfoType, POffsetInfoType, POffsetInfoTypeArray1Dim, POffsetInfoTypeArrayMDim,
  POffsetInfoTypeFbSfb, POffsetInfoTypeStd, POffsetInfoTypeString, POffsetInfoTypeStruct,
  POffsetInfoTypeStruct1Dim, POffsetInfoTypeStructMDim
} from './p-offset-info-type.js';

enum LegacyOffset { LibElement = 0, BoolInUdt = 1, ArrayInStruct = 2, PlainStatic = 4, Bool = 5, Array = 6, MultiDimArray = 7 }
const ushort = (value: number) => Math.min(value, 0xffff);

/** FW2.x S7-1200 A7/A8 records are exposed as the same lists as newer AB/AC records. */
export class PTagDescription {
  static deserialize(buffer: Reader): { name: string; element: PVartypeListElement; length: number } {
    const start = buffer.offset;
    const kind = S7p.decodeByte(buffer).value;
    const name = S7p.decodeWString(buffer, buffer.count() | 0).value;
    S7p.decodeByte(buffer); // unknown field
    const datatype = S7p.decodeByte(buffer).value;
    const element = new PVartypeListElement();
    element.softdatatype = buffer.count();
    const flags = S7p.decodeUInt32(buffer).value;
    element.lid = buffer.count();
    const typeSpecific = buffer.count();
    element.attributeFlags = this.mapAttributeFlags(flags, kind);
    element.bitoffsetinfoFlags = this.mapBitoffsetFlags(flags);
    element.offsetInfoType = this.decodeOffsetInfo(buffer, kind, datatype, typeSpecific);
    if (buffer.buffer[buffer.offset] === ElementID.TerminatingTagDescription) buffer.offset++;
    return { name, element, length: buffer.offset - start };
  }

  private static mapAttributeFlags(flags: number, kind: number): number {
    const type = kind === LegacyOffset.LibElement ? OffsetInfoType.FbSfb
      : kind === LegacyOffset.Array ? OffsetInfoType.Array1Dim
      : kind === LegacyOffset.MultiDimArray ? OffsetInfoType.ArrayMDim : OffsetInfoType.Std;
    return (type << 12) | ((flags & 0xc00000) >>> 12) | ((flags & 0x100000) >>> 11);
  }

  private static mapBitoffsetFlags(flags: number): number {
    return (flags & 0x2000000 ? 0x80 : 0) | (flags & 0x1000000 ? 0x08 : 0);
  }

  private static decodeOffsetInfo(buffer: Reader, kind: number, datatype: number, typeSpecific: number): POffsetInfoType {
    if (kind >= LegacyOffset.PlainStatic && kind <= LegacyOffset.MultiDimArray) {
      buffer.count(); buffer.count(); // accessibility, section
    } else if (kind > LegacyOffset.ArrayInStruct) {
      // Older CPUs can include unknown offset kinds. Skip complete VLQs up to the trailer.
      while (buffer.remaining && buffer.buffer[buffer.offset] !== ElementID.TerminatingTagDescription) buffer.count();
      return new POffsetInfoTypeStd();
    }

    const offsets = { optimizedAddress: buffer.count(), nonoptimizedAddress: buffer.count() };
    const struct = datatype === Datatype.Struct;
    const string = datatype === Datatype.S7String || datatype === Datatype.WString;
    switch (kind) {
      case LegacyOffset.LibElement:
        return Object.assign(new POffsetInfoTypeFbSfb(), offsets, { relationId: typeSpecific });
      case LegacyOffset.BoolInUdt:
      case LegacyOffset.Bool:
        buffer.count(); buffer.count(); // bit offset types
        return Object.assign(new POffsetInfoTypeStd(), offsets);
      case LegacyOffset.ArrayInStruct:
      case LegacyOffset.Array: {
        const arrayLowerBounds = S7p.decodeInt32Vlq(buffer).value, arrayElementCount = buffer.count();
        const pad1 = buffer.count(), pad2 = buffer.count();
        const info = struct ? Object.assign(new POffsetInfoTypeStruct1Dim(), { relationId: typeSpecific })
          : new POffsetInfoTypeArray1Dim();
        return Object.assign(info, offsets, { arrayLowerBounds, arrayElementCount,
          unspecifiedOffsetinfo1: ushort(kind === LegacyOffset.Array && string ? typeSpecific : pad1),
          unspecifiedOffsetinfo2: ushort(pad2) });
      }
      case LegacyOffset.MultiDimArray: {
        const info = struct ? Object.assign(new POffsetInfoTypeStructMDim(), { relationId: typeSpecific })
          : new POffsetInfoTypeArrayMDim();
        info.unspecifiedOffsetinfo1 = ushort(buffer.count());
        info.unspecifiedOffsetinfo2 = ushort(buffer.count());
        const dimensions = Math.min(buffer.count(), 6);
        info.arrayElementCount = 1;
        for (let d = 0; d < dimensions; d++) {
          info.mdimArrayLowerBounds[d] = S7p.decodeInt32Vlq(buffer).value;
          info.mdimArrayElementCount[d] = buffer.count();
          info.arrayElementCount = Math.imul(info.arrayElementCount, Math.max(1, info.mdimArrayElementCount[d])) >>> 0;
        }
        info.arrayLowerBounds = info.mdimArrayLowerBounds[0];
        return Object.assign(info, offsets);
      }
      default:
        if (struct) return Object.assign(new POffsetInfoTypeStruct(), offsets, { relationId: typeSpecific });
        if (string) return Object.assign(new POffsetInfoTypeString(), offsets,
          { unspecifiedOffsetinfo1: ushort(typeSpecific), unspecifiedOffsetinfo2: ushort((typeSpecific + 2) >>> 0) });
        return Object.assign(new POffsetInfoTypeStd(), offsets);
    }
  }
}
