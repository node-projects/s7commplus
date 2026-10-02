// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader, Writer, ProtocolError } from '../binary.js';
import { Datatype } from '../constants.js';
import type { StructValue } from '../values.js';
import { PValue, valueDecoders } from './p-value.js';
import { ValueByteArray } from './primitive-values.js';
import { S7p } from './s7p.js';
import { ensureClrArrayLength } from '../internal/clr-array.js';
import { requireClrReference } from '../internal/clr-reference.js';

export enum PackedStructTransportFlagBits { None = 0, ClassicNonoptimizedOffsets = 1, AlwaysSet = 2, Count2Present = 1024 }
const packed = (id: number) => (id > 0x90000000 && id < 0x9fffffff) || (id > 0x02000000 && id < 0x02ffffff);
const flagsNumber = (flags: number | boolean): number => {
  if (typeof flags !== 'number') throw new TypeError('Payload decoding requires numeric flags');
  return flags;
};

export class ValueStruct extends PValue {
  static readonly PackedStructTransportFlagBits = PackedStructTransportFlagBits;
  readonly type = Datatype.Struct;
  private elements = new Map<number, PValue | null>();
  packedStructInterfaceTimestamp = 0n;
  packedStructTransportFlags = PackedStructTransportFlagBits.AlwaysSet;
  constructor(private typeId: number, flags = 0) { super(flags); }
  getValue(): number { return this.typeId; }
  get value(): StructValue {
    if (!packed(this.typeId)) return { typeId: this.typeId, elements: this.elements };
    const bytes = [...this.elements.values()].find(v => v instanceof ValueByteArray) as ValueByteArray | undefined;
    return { typeId: this.typeId, timestamp: this.packedStructInterfaceTimestamp,
      transportFlags: this.packedStructTransportFlags, data: Buffer.from(bytes?.getValue() ?? []) };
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
          count(bytes.length);
          if (this.packedStructTransportFlags & PackedStructTransportFlagBits.Count2Present) count(bytes.length);
          for (const byte of bytes) buffer.u8(byte);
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
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueStruct {
    const datatypeFlags = flagsNumber(flags), typeId = S7p.decodeUInt32(buffer).value;
    const result = new ValueStruct(typeId, datatypeFlags);
    const count = () => disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    if (packed(typeId)) {
      result.packedStructInterfaceTimestamp = S7p.decodeUInt64(buffer).value;
      result.packedStructTransportFlags = count();
      let length = count();
      if (result.packedStructTransportFlags & PackedStructTransportFlagBits.Count2Present) length = count();
      ensureClrArrayLength(length);
      const bytes: number[] = [];
      for (let i = 0; i < length; i++) bytes.push(S7p.decodeByte(buffer).value);
      result.addStructElement(typeId, new ValueByteArray(bytes));
    } else {
      for (let id = count(); id !== 0; id = count()) result.addStructElement(id, PValue.deserialize(buffer, disableVlq));
    }
    return result;
  }
}

export class ValueStructArray extends PValue {
  readonly type = Datatype.Struct;
  private values: (ValueStruct | null)[];
  constructor(values: (ValueStruct | null)[] | null, flags = 0x10) { super(flags); this.values = values ?? []; }
  get value(): (StructValue | null)[] { return this.values.map(v => v === null ? null : v.value); }
  getValue(): (ValueStruct | null)[] { return [...this.values]; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type).vlq(this.values.length);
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
    const datatypeFlags = flagsNumber(flags), count = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(count);
    const values: ValueStruct[] = [];
    for (let i = 0; i < count; i++) values.push(ValueStruct.deserialize(buffer, datatypeFlags, disableVlq));
    return new ValueStructArray(values, datatypeFlags);
  }
}
valueDecoders.set(Datatype.Struct + ':scalar', ValueStruct.deserialize);
valueDecoders.set(Datatype.Struct + ':array', ValueStructArray.deserialize);
