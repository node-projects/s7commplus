// Port of Core/S7p.cs. LGPL-3.0-or-later.
import { Reader, Writer, ProtocolError } from '../binary.js';
import { ElementID, Ids } from '../constants.js';
import { PObject } from './p-object.js';
import { PValue } from './p-value.js';
import { PVartypeList } from './p-vartype-list.js';
import { PVarnameList } from './p-varname-list.js';
import { PTagDescription } from './p-tag-description.js';
import { ValueRID, ValueAID, ValueUDInt } from './primitive-values.js';

/** C# out parameters become named fields; reported byte counts retain C# semantics. */
export interface S7pDecoded<T> { length: number; value: T }
/** Mutable C# ref ownership remains observable even when decoding throws. */
export interface S7pReference<T> { value: T }
export class S7p {
  static decodeObjectList(buffer: Reader, reference?: S7pReference<PObject[] | null>): S7pDecoded<PObject[]> {
    let length = 0;
    const value: PObject[] = [];
    if (reference) reference.value = value;
    let tag = this.decodeByte(buffer);
    if (tag.length === 0) return { length, value };
    buffer.offset--;
    while (tag.value === ElementID.StartOfObject) {
      const before = buffer.offset;
      const object = this.decodeObject(buffer, null, true);
      length += object.length;
      if (buffer.offset <= before) throw Object.assign(new ProtocolError('Object-list parser made no progress.'), { name: 'InvalidDataException' });
      value.push(object.value!);
      tag = this.decodeByte(buffer);
      if (tag.length === 0) break;
      buffer.offset--;
    }
    return { length, value };
  }
  static decodeObject(buffer: Reader, object: PObject | null = null, asList = false, depth = 0,
    reference?: S7pReference<PObject | null>): S7pDecoded<PObject | null> {
    let length = 0, terminate = false;
    do {
      const before = buffer.offset, tag = this.decodeByte(buffer);
      length += tag.length;
      if (buffer.offset <= before) throw Object.assign(new ProtocolError('Object parser made no progress.'), { name: 'InvalidDataException' });
      switch (tag.value) {
        case ElementID.StartOfObject: {
          const child = new PObject();
          const isRoot = object === null;
          if (isRoot) {
            object = child;
            if (reference) reference.value = child;
          }
          const relation = this.decodeUInt32(buffer); child.relationId = relation.value; length += relation.length;
          const type = this.decodeUInt32Vlq(buffer); child.classId = type.value; length += type.length;
          const flags = this.decodeUInt32Vlq(buffer); child.classFlags = flags.value; length += flags.length;
          const attribute = this.decodeUInt32Vlq(buffer); child.attributeId = attribute.value; length += attribute.length;
          if (isRoot) {
            if (!asList) length += this.decodeObject(buffer, object, false, depth + 1).length;
          } else {
            length += this.decodeObject(buffer, child, false, depth + 1).length;
            object!.addObject(child);
          }
          break;
        }
        case ElementID.TerminatingObject: terminate = true; break;
        case ElementID.Attribute: {
          const id = this.decodeUInt32Vlq(buffer); length += id.length;
          object!.setDecodedAttribute(id.value, PValue.deserialize(buffer));
          break;
        }
        case ElementID.Relation: {
          const id = this.decodeUInt32Vlq(buffer), relation = this.decodeUInt32(buffer);
          length += id.length + relation.length;
          object!.addRelation(id.value, relation.value);
          break;
        }
        case ElementID.StartOfTagDescription: {
          const tag = PTagDescription.deserialize(buffer);
          length += tag.length;
          object!.addTagDescription(tag.name, tag.element);
          break;
        }
        case ElementID.TerminatingTagDescription: break;
        case ElementID.VartypeList: {
          const types = new PVartypeList(); length += types.deserialize(buffer); object!.setVartypeList(types); break;
        }
        case ElementID.VarnameList: {
          const names = new PVarnameList(); length += names.deserialize(buffer); object!.setVarnameList(names); break;
        }
        default: terminate = true; break;
      }
    } while (!terminate);
    if (object) object.deserializeByteCount = length;
    return { length, value: object };
  }
  static encodeObjectQualifier(buffer: Writer): number {
    let length = this.encodeUInt32(buffer, Ids.ObjectQualifier);
    const parentRid = new ValueRID(0), compositionAid = new ValueAID(0), keyQualifier = new ValueUDInt(0);
    length += this.encodeUInt32Vlq(buffer, Ids.ParentRID); length += parentRid.serialize(buffer);
    length += this.encodeUInt32Vlq(buffer, Ids.CompositionAID); length += compositionAid.serialize(buffer);
    length += this.encodeUInt32Vlq(buffer, Ids.KeyQualifier); length += keyQualifier.serialize(buffer);
    return length + this.encodeByte(buffer, 0);
  }
  static getUInt32VlqLength(value: number): number {
    value >>>= 0;
    return value < 0x80 ? 1 : value < 0x4000 ? 2 : value < 0x200000 ? 3 : value < 0x10000000 ? 4 : 5;
  }
  static encodeUInt32Vlq(buffer: Writer, value: number): number {
    value >>>= 0;
    if (value < 0x80) { buffer.u8(value); return 1; }
    const length = S7p.getUInt32VlqLength(value);
    const bytes = Buffer.allocUnsafe(length);
    bytes[length - 1] = value & 0x7f;
    for (let i = length - 2; i >= 0; i--) bytes[i] = ((value >>>= 7) & 0x7f) | 0x80;
    buffer.bytes(bytes); return length;
  }
  static encodeInt32Vlq(buffer: Writer, value: number): number {
    const bytes = Buffer.alloc(5);
    let magnitude = Math.abs(value), length = 1;
    bytes[0] = value & 0x7f;
    for (let i = 1; i < 5; i++) {
      if (magnitude < 0x40) break;
      length++; magnitude >>>= 7; value >>= 7;
      bytes[i] = (value & 0x7f) + 0x80;
    }
    for (let i = length - 1; i >= 0; i--) buffer.u8(bytes[i]);
    return length;
  }
  static encodeUInt64Vlq(buffer: Writer, value: bigint): number {
    const bytes = Buffer.alloc(9), special = value > 0x00ffffffffffffffn;
    bytes[0] = Number(value & (special ? 0xffn : 0x7fn));
    let length = 1;
    for (let i = 1; i < 9; i++) {
      if (value < 0x80n) break;
      length++; value >>= i === 1 && special ? 8n : 7n;
      bytes[i] = Number(value & 0x7fn) + 0x80;
    }
    if (special && length === 8) { length++; bytes[8] = 0x80; }
    for (let i = length - 1; i >= 0; i--) buffer.u8(bytes[i]);
    return length;
  }
  static encodeInt64Vlq(buffer: Writer, value: bigint): number {
    const bytes = Buffer.alloc(9);
    let magnitude = value < 0n ? -value : value;
    const special = magnitude > 0x007fffffffffffffn;
    bytes[0] = Number(value & (special ? 0xffn : 0x7fn));
    let length = 1;
    for (let i = 1; i < 9; i++) {
      if (magnitude < 0x40n) break;
      length++; const shift = i === 1 && special ? 8n : 7n;
      magnitude >>= shift; value >>= shift;
      bytes[i] = Number(value & 0x7fn) + 0x80;
    }
    if (special && length === 8) { length++; bytes[8] = value >= 0n ? 0x80 : 0xff; }
    for (let i = length - 1; i >= 0; i--) buffer.u8(bytes[i]);
    return length;
  }
  private static readVlqOctet(buffer: Reader, type: string, extension = false): number {
    if (buffer.remaining < 1) throw Object.assign(new ProtocolError(`Truncated ${type} VLQ ${extension ? 'extension byte' : 'value'}.`), { name: 'InvalidDataException' });
    return buffer.u8();
  }
  static decodeUInt32Vlq(buffer: Reader): S7pDecoded<number> {
    let value = 0, length = 0;
    for (let counter = 1; counter <= 5; counter++) {
      const octet = this.readVlqOctet(buffer, 'UInt32'); length++;
      value = ((value << 7) + (octet & 0x7f)) >>> 0;
      if ((octet & 0x80) === 0) break;
    }
    return { length, value };
  }
  static decodeInt32Vlq(buffer: Reader): S7pDecoded<number> {
    let value = 0, length = 0;
    for (let counter = 1; counter <= 5; counter++) {
      let octet = this.readVlqOctet(buffer, 'Int32'); length++;
      if (counter === 1 && (octet & 0x40) !== 0) { octet &= 0xbf; value = -64; }
      else value <<= 7;
      value = (value + (octet & 0x7f)) | 0;
      if ((octet & 0x80) === 0) break;
    }
    return { length, value };
  }
  static decodeUInt64Vlq(buffer: Reader): S7pDecoded<bigint> {
    let value = 0n, length = 0, cont = 0;
    for (let counter = 1; counter <= 8; counter++) {
      const octet = this.readVlqOctet(buffer, 'UInt64'); length++;
      value = (value << 7n) + BigInt(octet & 0x7f); cont = octet & 0x80;
      if (cont === 0) break;
    }
    if (cont > 0) { const octet = this.readVlqOctet(buffer, 'UInt64', true); length++; value = (value << 8n) + BigInt(octet); }
    return { length, value: BigInt.asUintN(64, value) };
  }
  static decodeInt64Vlq(buffer: Reader): S7pDecoded<bigint> {
    let value = 0n, length = 0, cont = 0;
    for (let counter = 1; counter <= 8; counter++) {
      let octet = this.readVlqOctet(buffer, 'Int64'); length++;
      if (counter === 1 && (octet & 0x40) !== 0) { octet &= 0xbf; value = -64n; }
      else value <<= 7n;
      value += BigInt(octet & 0x7f); cont = octet & 0x80;
      if (cont === 0) break;
    }
    if (cont > 0) { const octet = this.readVlqOctet(buffer, 'Int64', true); length++; value = (value << 8n) + BigInt(octet); }
    return { length, value: BigInt.asIntN(64, value) };
  }
  static encodeByte(buffer: Writer, value: number): number { buffer.u8(value); return 1; }
  static encodeUInt16(buffer: Writer, value: number): number { buffer.u16(value); return 2; }
  static encodeInt16(buffer: Writer, value: number): number {
    if (!Number.isInteger(value) || value < -32768 || value > 32767) throw new RangeError('Int16 out of range');
    buffer.u16(value & 0xffff); return 2;
  }
  static encodeUInt32(buffer: Writer, value: number): number { buffer.u32(value); return 4; }
  static encodeInt32(buffer: Writer, value: number): number { buffer.u32(value >>> 0); return 4; }
  static encodeUInt64(buffer: Writer, value: bigint): number { buffer.u64(value); return 8; }
  static encodeInt64(buffer: Writer, value: bigint): number { buffer.u64(BigInt.asUintN(64, value)); return 8; }
  static decodeByte(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 1 ? { length: 0, value: 0 } : { length: 1, value: buffer.u8() };
  }
  static decodeUInt16(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 2 ? { length: 0, value: 0 } : { length: 2, value: buffer.u16() };
  }
  static decodeUInt16LE(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 2 ? { length: 0, value: 0 } : { length: 2, value: buffer.u16LE() };
  }
  static decodeInt16(buffer: Reader): S7pDecoded<number> {
    if (buffer.remaining < 2) return { length: 0, value: 0 };
    return { length: 2, value: buffer.bytes(2).readInt16BE() };
  }
  static decodeUInt32(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 4 ? { length: 0, value: 0 } : { length: 4, value: buffer.u32() };
  }
  static decodeUInt32LE(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 4 ? { length: 0, value: 0 } : { length: 4, value: buffer.u32LE() };
  }
  static decodeInt32LE(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 4 ? { length: 0, value: 0 } : { length: 4, value: buffer.i32LE() };
  }
  static decodeInt32(buffer: Reader): S7pDecoded<number> {
    if (buffer.remaining < 4) return { length: 0, value: 0 };
    return { length: 4, value: buffer.bytes(4).readInt32BE() };
  }
  static decodeUInt64(buffer: Reader): S7pDecoded<bigint> {
    return buffer.remaining < 8 ? { length: 0, value: 0n } : { length: 8, value: buffer.u64() };
  }
  static decodeInt64(buffer: Reader): S7pDecoded<bigint> {
    return buffer.remaining < 8 ? { length: 0, value: 0n } : { length: 8, value: BigInt.asIntN(64, buffer.u64()) };
  }
  static encodeFloat(buffer: Writer, value: number): number {
    const bytes = Buffer.alloc(4);
    if (Number.isNaN(value)) {
      // JavaScript's float conversion quiets signaling NaNs. DecodeFloat stores
      // the single's mantissa in the corresponding double bits to retain it.
      const double = Buffer.alloc(8); double.writeDoubleBE(value);
      const bits = double.readBigUInt64BE();
      const fraction = Number((bits & 0xfffffffffffffn) >> 29n) || 0x400000;
      bytes.writeUInt32BE(Number((bits >> 63n) << 31n) + 0x7f800000 + fraction);
    } else bytes.writeFloatBE(value);
    buffer.bytes(bytes); return 4;
  }
  static encodeDouble(buffer: Writer, value: number): number {
    const bytes = Buffer.alloc(8); bytes.writeDoubleBE(value); buffer.bytes(bytes); return 8;
  }
  static decodeFloat(buffer: Reader): S7pDecoded<number> {
    if (buffer.remaining < 4) return { length: 0, value: 0 };
    const bytes = buffer.bytes(4), bits = bytes.readUInt32BE();
    if ((bits & 0x7f800000) === 0x7f800000 && (bits & 0x7fffff) !== 0) {
      const double = Buffer.alloc(8);
      double.writeBigUInt64BE((BigInt(bits >>> 31) << 63n) | 0x7ff0000000000000n | (BigInt(bits & 0x7fffff) << 29n));
      return { length: 4, value: double.readDoubleBE() };
    }
    return { length: 4, value: bytes.readFloatBE() };
  }
  static decodeDouble(buffer: Reader): S7pDecoded<number> {
    return buffer.remaining < 8 ? { length: 0, value: 0 } : { length: 8, value: buffer.bytes(8).readDoubleBE() };
  }
  static encodeWString(buffer: Writer, value: string): number {
    const bytes = Buffer.from(value, 'utf8'); buffer.bytes(bytes); return bytes.length;
  }
  static decodeWString(buffer: Reader, length: number): S7pDecoded<string> {
    if (buffer.remaining < length) return { length: 0, value: '' };
    if (length < 0) {
      const error = new RangeError('Arithmetic operation resulted in an overflow.');
      error.name = 'OverflowException'; throw error;
    }
    return { length, value: buffer.bytes(length).toString('utf8') };
  }
  static encodeOctets(buffer: Writer, value: Uint8Array | null): number {
    if (!value?.length) return 0;
    buffer.bytes(value); return value.length;
  }
  static decodeOctets(buffer: Reader, length: number): S7pDecoded<Buffer | null> {
    if (length <= 0 || buffer.remaining < length) return { length: 0, value: null };
    return { length, value: Buffer.from(buffer.bytes(length)) };
  }
  static decodeHeader(buffer: Reader): { length: number; version: number; payloadLength: number } {
    if (buffer.remaining < 4) return { length: 0, version: 0, payloadLength: 0 };
    buffer.u8();
    return { length: 4, version: buffer.u8(), payloadLength: this.decodeUInt16(buffer).value };
  }
  static encodeHeader(buffer: Writer, version: number, length: number): number {
    buffer.u8(0x72).u8(version); this.encodeUInt16(buffer, length); return 4;
  }
}
