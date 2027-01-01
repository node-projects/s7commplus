// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader, Writer, ProtocolError } from '../binary.js';
import { Datatype } from '../constants.js';
import type { StructValue } from '../values.js';
import { PValue, valueDecoders } from './p-value.js';
import { ValueByteArray } from './primitive-values.js';
import { S7p } from './s7p.js';
import { requireClrReference } from '../internal/clr-reference.js';

export enum PackedStructTransportFlagBits { None = 0, ClassicNonoptimizedOffsets = 1, AlwaysSet = 2, Count2Present = 1024 }
const packed = (id: number) => (id > 0x90000000 && id < 0x9fffffff) || (id > 0x02000000 && id < 0x02ffffff);
const invalidData = (message: string) => Object.assign(new ProtocolError(message), { name: 'InvalidDataException' });
const flagsNumber = (flags: number | boolean): number => {
  if (typeof flags !== 'number') throw new TypeError('Payload decoding requires numeric flags');
  return flags;
};

export class ValueStruct extends PValue {
  static readonly dtlTypeId = 0x02000043;
  static readonly dtlSize = 12;
  static readonly PackedStructTransportFlagBits = PackedStructTransportFlagBits;
  readonly type = Datatype.Struct;
  private elements = new Map<number, PValue | null>();
  packedStructInterfaceTimestamp = 0n;
  packedStructTransportFlags = PackedStructTransportFlagBits.AlwaysSet;
  packedStructFirstCount = 0;
  constructor(private typeId: number, flags = 0) { super(flags); }
  getValue(): number { return this.typeId; }
  get value(): StructValue {
    if (!packed(this.typeId)) return { typeId: this.typeId, elements: this.elements };
    const bytes = [...this.elements.values()].find(v => v instanceof ValueByteArray) as ValueByteArray | undefined;
    return { typeId: this.typeId, timestamp: this.packedStructInterfaceTimestamp,
      transportFlags: this.packedStructTransportFlags, data: Buffer.from(bytes?.getValue() ?? []),
      ...(this.packedStructFirstCount ? { count: this.packedStructFirstCount } : {}) };
  }
  addStructElement(id: number, element: PValue | null): void {
    if (this.elements.has(id)) {
      const error = new Error(`An item with the same key has already been added. Key: ${id}`);
      error.name = 'ArgumentException'; throw error;
    }
    this.elements.set(id, element);
  }
  getStructElement(id: number): PValue | null {
    if (!this.elements.has(id)) {
      const error = new Error(`The given key '${id}' was not present in the dictionary.`);
      error.name = 'KeyNotFoundException'; throw error;
    }
    return this.elements.get(id)!;
  }
  tryGetStructElement(id: number): PValue | null | undefined { return this.elements.get(id); }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    this.serializePayload(buffer, false);
    return buffer.length - start;
  }
  serializePayload(buffer: Writer, disableVlq: boolean): number {
    const start = buffer.length;
    const count = (n: number) => disableVlq ? buffer.u32(n) : buffer.vlq(n);
    buffer.u32(this.typeId);
    if (packed(this.typeId)) {
      for (const element of this.elements.values()) {
        buffer.u64(this.packedStructInterfaceTimestamp);
        count(this.packedStructTransportFlags);
        if (element === null) {
          const error = new TypeError('Object reference not set to an instance of an object.');
          error.name = 'NullReferenceException'; throw error;
        }
        if (element.constructor === ValueByteArray) {
          const bytes = requireClrReference((element as ValueByteArray).getValue());
          const hasTotalLength = this.packedStructTransportFlags & PackedStructTransportFlagBits.Count2Present;
          count(hasTotalLength && this.packedStructFirstCount ? this.packedStructFirstCount : bytes.length);
          if (hasTotalLength) count(bytes.length);
          buffer.bytes(Uint8Array.from(bytes));
        }
      }
    } else {
      for (const [id, element] of this.elements) {
        count(id);
        if (element === null) {
          const error = new TypeError('Object reference not set to an instance of an object.');
          error.name = 'NullReferenceException'; throw error;
        }
        element.serialize(buffer);
      }
      count(0);
    }
    return buffer.length - start;
  }
  toString(): string {
    let text = '<Value type ="Struct">' + EOL + '<ID>' + this.typeId + '</ID>' + EOL;
    if (packed(this.typeId)) text += '<PackedStructInterfaceTimestamp>' + this.packedStructInterfaceTimestamp
      + '</PackedStructInterfaceTimestamp>' + EOL + '<PackedStructTransportFlags>' + this.packedStructTransportFlags
      + '</PackedStructTransportFlags>' + EOL;
    for (const [id, element] of this.elements) {
      if (element === null) {
        const error = new TypeError('Object reference not set to an instance of an object.');
        error.name = 'NullReferenceException'; throw error;
      }
      text += '<Element>' + EOL + '<ID>' + id + '</ID>' + EOL + element.toString() + EOL + '</Element>' + EOL;
    }
    return text + '</Value>' + EOL;
  }
  static decodePackedCounter(buffer: Reader, disableVlq: boolean) {
    return disableVlq ? S7p.decodeUInt32(buffer) : S7p.decodeUInt32Vlq(buffer);
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueStruct {
    const datatypeFlags = flagsNumber(flags), typeId = S7p.decodeUInt32(buffer).value;
    const result = new ValueStruct(typeId, datatypeFlags);
    const count = () => disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    if (packed(typeId)) {
      const timestamp = S7p.decodeUInt64(buffer);
      if (!timestamp.length) throw invalidData('Truncated packed Struct header.');
      result.packedStructInterfaceTimestamp = timestamp.value;
      const transportFlags = ValueStruct.decodePackedCounter(buffer, disableVlq);
      const first = ValueStruct.decodePackedCounter(buffer, disableVlq);
      if (!transportFlags.length || !first.length) throw invalidData('Truncated packed Struct header.');
      result.packedStructTransportFlags = transportFlags.value;
      let length = first.value;
      if (result.packedStructTransportFlags & PackedStructTransportFlagBits.Count2Present) {
        result.packedStructFirstCount = length;
        const total = ValueStruct.decodePackedCounter(buffer, disableVlq);
        if (!total.length) throw invalidData('Truncated packed Struct payload length.');
        length = total.value;
      }
      if (length > 0x7fffffff || length > buffer.remaining) throw invalidData('Packed Struct payload exceeds the remaining bytes.');
      result.addStructElement(typeId, new ValueByteArray(Array.from(buffer.bytes(length))));
    } else {
      for (let id = count(); id !== 0; id = count()) result.addStructElement(id, PValue.deserialize(buffer, disableVlq));
    }
    return result;
  }
}

export class ValueStructArray extends PValue {
  readonly type = Datatype.Struct;
  private values: (ValueStruct | null)[] = [];
  private packedDtl?: ValueStruct;
  constructor(values: (ValueStruct | null)[] | null, flags?: number);
  constructor(interfaceTimestamp: bigint, payload: number[]);
  constructor(values: (ValueStruct | null)[] | null | bigint, flags: number | number[] = 0x10) {
    super(typeof flags === 'number' ? flags : 0x10);
    if (typeof values !== 'bigint') { this.values = values ?? []; return; }
    if (!Array.isArray(flags)) throw new TypeError('Expected DTL payload.');
    const dtl = this.packedDtl = new ValueStruct(ValueStruct.dtlTypeId);
    dtl.packedStructInterfaceTimestamp = values;
    dtl.packedStructTransportFlags = PackedStructTransportFlagBits.AlwaysSet | PackedStructTransportFlagBits.Count2Present;
    dtl.packedStructFirstCount = ValueStruct.dtlSize;
    dtl.addStructElement(ValueStruct.dtlTypeId, new ValueByteArray(flags));
  }
  get value(): (StructValue | null)[] { return this.getValue().map(v => v === null ? null : v.value); }
  getValue(): (ValueStruct | null)[] {
    if (!this.packedDtl) return [...this.values];
    const { dtlTypeId, dtlSize } = ValueStruct;
    const bytes = (this.packedDtl.getStructElement(dtlTypeId) as ValueByteArray).getValue()!;
    const values: ValueStruct[] = [];
    for (let i = 0; i + dtlSize <= bytes.length; i += dtlSize) {
      const item = new ValueStruct(dtlTypeId);
      item.packedStructInterfaceTimestamp = this.packedDtl.packedStructInterfaceTimestamp;
      item.packedStructTransportFlags = this.packedDtl.packedStructTransportFlags & ~PackedStructTransportFlagBits.Count2Present;
      item.addStructElement(dtlTypeId, new ValueByteArray(bytes.slice(i, i + dtlSize)));
      values.push(item);
    }
    return values;
  }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    if (this.packedDtl) return 2 + this.packedDtl.serializePayload(buffer, false);
    buffer.vlq(this.values.length);
    for (const value of this.values) {
      if (value === null) {
        const error = new TypeError('Object reference not set to an instance of an object.');
        error.name = 'NullReferenceException'; throw error;
      }
      value.serializePayload(buffer, false);
    }
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x10, disableVlq = false): ValueStructArray {
    const datatypeFlags = flagsNumber(flags);
    if (ValueStructArray.hasPackedDtlHeader(buffer, disableVlq)) {
      const packed = ValueStruct.deserialize(buffer, datatypeFlags, disableVlq);
      const bytes = (packed.getStructElement(ValueStruct.dtlTypeId) as ValueByteArray).getValue()!;
      if (bytes.length % ValueStruct.dtlSize) throw invalidData('Packed DTL array payload is not a multiple of the DTL element size.');
      const result = new ValueStructArray([], datatypeFlags);
      result.packedDtl = packed;
      return result;
    }
    const count = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    if (count > buffer.remaining / (disableVlq ? 8 : 5)) throw invalidData('Struct array count exceeds the remaining payload.');
    const values: ValueStruct[] = [];
    for (let i = 0; i < count; i++) values.push(ValueStruct.deserialize(buffer, datatypeFlags, disableVlq));
    return new ValueStructArray(values, datatypeFlags);
  }

  private static hasPackedDtlHeader(buffer: Reader, disableVlq: boolean): boolean {
    if (buffer.remaining < (disableVlq ? 20 : 14)) return false;
    const start = buffer.offset;
    try {
      // An ordinary array count and the first type ID may also start with 02 00 00 43.
      if (buffer.u32() !== ValueStruct.dtlTypeId) return false;
      buffer.offset += 8;
      const { ClassicNonoptimizedOffsets, AlwaysSet, Count2Present } = PackedStructTransportFlagBits;
      const flags = ValueStruct.decodePackedCounter(buffer, disableVlq).value;
      return (flags & AlwaysSet) !== 0 && (flags & ~(ClassicNonoptimizedOffsets | AlwaysSet | Count2Present)) === 0
        && ValueStruct.decodePackedCounter(buffer, disableVlq).value === ValueStruct.dtlSize;
    } catch (error) {
      if (error instanceof ProtocolError) return false;
      throw error;
    } finally { buffer.offset = start; }
  }
}
valueDecoders.set(Datatype.Struct + ':scalar', ValueStruct.deserialize);
valueDecoders.set(Datatype.Struct + ':array', ValueStructArray.deserialize);
