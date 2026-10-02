// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer } from '../binary.js';
import { Datatype } from '../constants.js';
import { PValue, valueDecoders } from './p-value.js';
import { S7p } from './s7p.js';
import { ensureClrArrayLength } from '../internal/clr-array.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { ClrDictionaryMap } from '../internal/clr-dictionary-map.js';

function payloadFlags(flags: number | boolean): number {
  if (typeof flags !== 'number') throw new TypeError('Payload decoding requires numeric flags');
  return flags;
}
function arrayCount(buffer: Reader, disableVlq: boolean): number {
  const count = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
  ensureClrArrayLength(count);
  return count;
}

export class ValueNull extends PValue {
  readonly type = Datatype.Null;
  readonly value = null;
  serialize(buffer: Writer): number {
    buffer.u8(this.flags).u8(this.type);
    return 2;
  }
  toString(): string { return '<Value type="Null"></Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0): ValueNull {
    return new ValueNull(payloadFlags(flags));
  }
}

export class ValueNullArray extends PValue {
  readonly type = Datatype.Null;
  constructor(readonly count: number, flags = 0x10) { super(flags); }
  get value(): number { return this.count; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type).vlq(this.count);
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x10, disableVlq = false): ValueNullArray {
    const datatypeFlags = payloadFlags(flags);
    // A null array stores its logical count without allocating a payload array.
    const count = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    return new ValueNullArray(count, datatypeFlags);
  }
}

export class ValueS7String extends PValue {
  readonly type = Datatype.S7String;
  constructor(readonly maximumLength: number, flags = 0) { super(flags); }
  get value(): number { return this.maximumLength; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    this.serializePayload(buffer, false);
    return buffer.length - start;
  }
  serializePayload(buffer: Writer, disableVlq: boolean): number {
    const start = buffer.length;
    if (disableVlq) buffer.u32(this.maximumLength); else buffer.vlq(this.maximumLength);
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueS7String {
    const datatypeFlags = payloadFlags(flags);
    const length = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    return new ValueS7String(length, datatypeFlags);
  }
}

export class ValueS7StringArray extends PValue {
  readonly type = Datatype.S7String;
  private readonly values: (ValueS7String | null)[];
  constructor(values: (ValueS7String | null)[] | null, flags = 0x10) { super(flags); this.values = values ?? []; }
  get value(): (number | null)[] { return this.values.map(value => value?.maximumLength ?? null); }
  getValue(): (ValueS7String | null)[] { return [...this.values]; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type).vlq(this.values.length);
    for (const value of this.values) requireClrReference(value).serializePayload(buffer, false);
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x10, disableVlq = false): ValueS7StringArray {
    const datatypeFlags = payloadFlags(flags), count = arrayCount(buffer, disableVlq);
    const values: ValueS7String[] = [];
    for (let index = 0; index < count; index++) values.push(ValueS7String.deserialize(buffer, datatypeFlags, disableVlq));
    return new ValueS7StringArray(values, datatypeFlags);
  }
}

export class ValueVariant extends PValue {
  readonly type = Datatype.Variant;
  constructor(readonly value: number, flags = 0) { super(flags); }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    this.serializePayload(buffer, false);
    return buffer.length - start;
  }
  serializePayload(buffer: Writer, disableVlq: boolean): number {
    const start = buffer.length;
    if (disableVlq) buffer.u32(this.value); else buffer.vlq(this.value);
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueVariant {
    const datatypeFlags = payloadFlags(flags);
    return new ValueVariant(disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count(), datatypeFlags);
  }
}

export class ValueVariantArray extends PValue {
  readonly type = Datatype.Variant;
  private readonly values: (ValueVariant | null)[];
  constructor(values: (ValueVariant | null)[] | null, flags = 0x10) { super(flags); this.values = values ?? []; }
  get value(): (number | null)[] { return this.values.map(value => value?.getValue() ?? null); }
  getValue(): (ValueVariant | null)[] { return [...this.values]; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type).vlq(this.values.length);
    for (const value of this.values) requireClrReference(value).serializePayload(buffer, false);
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x10, disableVlq = false): ValueVariantArray {
    const datatypeFlags = payloadFlags(flags), count = arrayCount(buffer, disableVlq);
    const values: ValueVariant[] = [];
    for (let index = 0; index < count; index++) values.push(ValueVariant.deserialize(buffer, datatypeFlags, disableVlq));
    return new ValueVariantArray(values, datatypeFlags);
  }
}

export class ValueVariantSparseArray extends PValue {
  readonly type = Datatype.Variant;
  private readonly values: Map<number, ValueVariant | null>;
  constructor(values: Map<number, ValueVariant | null> | null) { super(0x40); this.values = values == null ? new ClrDictionaryMap() : ClrDictionaryMap.adopt(values); }
  get value(): Map<number, number | null> { return new ClrDictionaryMap([...this.values].map(([key, value]) => [key, value?.getValue() ?? null])); }
  getValue(): Map<number, ValueVariant | null> { return new ClrDictionaryMap(this.values); }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    for (const [key, value] of this.values) { buffer.vlq(key); requireClrReference(value).serializePayload(buffer, false); }
    buffer.u8(0);
    return buffer.length - start;
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x40, disableVlq = false): ValueVariantSparseArray {
    const datatypeFlags = payloadFlags(flags), values = new ClrDictionaryMap<number, ValueVariant>();
    while (true) {
      const key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
      if (key === 0) {
        const result = new ValueVariantSparseArray(values);
        result.flags = datatypeFlags;
        return result;
      }
      const value = ValueVariant.deserialize(buffer, datatypeFlags, disableVlq);
      if (values.has(key)) throw Object.assign(new Error(`An item with the same key has already been added. Key: ${key}`), { name: 'ArgumentException' });
      values.set(key, value);
    }
  }
}
valueDecoders.set(Datatype.Null + ':scalar', ValueNull.deserialize);
valueDecoders.set(Datatype.Null + ':array', ValueNullArray.deserialize);
valueDecoders.set(Datatype.S7String + ':scalar', ValueS7String.deserialize);
valueDecoders.set(Datatype.S7String + ':array', ValueS7StringArray.deserialize);
valueDecoders.set(Datatype.Variant + ':scalar', ValueVariant.deserialize);
valueDecoders.set(Datatype.Variant + ':array', ValueVariantArray.deserialize);
valueDecoders.set(Datatype.Variant + ':sparse', ValueVariantSparseArray.deserialize);
