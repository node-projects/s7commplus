// Generated from Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer } from '../binary.js';
import { Datatype } from '../constants.js';
import { encodeScalar, decodeScalar } from '../values.js';
import { PValue, valueDecoders } from './p-value.js';
import { S7p } from './s7p.js';
import { appendNumberPreservingNaN, copyNumberArray } from '../internal/number-array.js';
import { ensureClrArrayLength } from '../internal/clr-array.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { ClrDictionaryMap } from '../internal/clr-dictionary-map.js';
import { formatGeneral, formatGeneralSingle, invariantNumberCulture } from '../internal/number-format.js';
const formatGeneralDouble = (value: number): string => formatGeneral(value, invariantNumberCulture);
const diagnostic = (value: unknown): string => value === null ? '' : typeof value === 'boolean' ? (value ? 'True' : 'False') : String(value);

export class ValueBool extends PValue {
  readonly type = Datatype.Bool;
  private static readonly falseValue = Object.freeze(new ValueBool(false));
  private static readonly trueValue = Object.freeze(new ValueBool(true));
  value: boolean;
  constructor(value: boolean, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): boolean { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="Bool">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueBool {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.Bool, buffer, disableVlq, 0) as boolean;
    if (flags === 0) return value ? ValueBool.trueValue : ValueBool.falseValue;
    return new ValueBool(value, flags);
  }
}
valueDecoders.set(Datatype.Bool + ':scalar', ValueBool.deserialize);

export class ValueBoolArray extends PValue {
  readonly type = Datatype.Bool;
  value: boolean[] | null;
  constructor(value: boolean[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): boolean[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="BoolArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueBoolArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: boolean[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.Bool, buffer, disableVlq, 0) as boolean);
    return new ValueBoolArray(value, flags);
  }
}
valueDecoders.set(Datatype.Bool + ':array', ValueBoolArray.deserialize);

export class ValueUSInt extends PValue {
  readonly type = Datatype.USInt;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="USInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueUSInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.USInt, buffer, disableVlq, 0) as number;
    return new ValueUSInt(value, flags);
  }
}
valueDecoders.set(Datatype.USInt + ':scalar', ValueUSInt.deserialize);

export class ValueUSIntArray extends PValue {
  readonly type = Datatype.USInt;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="USIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueUSIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.USInt, buffer, disableVlq, 0) as number);
    return new ValueUSIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.USInt + ':array', ValueUSIntArray.deserialize);

export class ValueUInt extends PValue {
  readonly type = Datatype.UInt;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="UInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueUInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.UInt, buffer, disableVlq, 0) as number;
    return new ValueUInt(value, flags);
  }
}
valueDecoders.set(Datatype.UInt + ':scalar', ValueUInt.deserialize);

export class ValueUIntArray extends PValue {
  readonly type = Datatype.UInt;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="UIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueUIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.UInt, buffer, disableVlq, 0) as number);
    return new ValueUIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.UInt + ':array', ValueUIntArray.deserialize);

export class ValueUDInt extends PValue {
  readonly type = Datatype.UDInt;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="UDInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueUDInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.UDInt, buffer, disableVlq, 0) as number;
    return new ValueUDInt(value, flags);
  }
}
valueDecoders.set(Datatype.UDInt + ':scalar', ValueUDInt.deserialize);

export class ValueUDIntArray extends PValue {
  readonly type = Datatype.UDInt;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="UDIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueUDIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.UDInt, buffer, disableVlq, 0) as number);
    return new ValueUDIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.UDInt + ':array', ValueUDIntArray.deserialize);

export class ValueUDIntSparseArray extends PValue {
  readonly type = Datatype.UDInt;
  value: Map<number, number> | null;
  constructor(value: Map<number, number> | null, flags = 64) {
    super(flags);
    this.value = value === null ? null : new ClrDictionaryMap(value);
  }
  getValue(): Map<number, number> | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    for (const [key, value] of values) { buffer.vlq(key); encodeScalar(this.type, value, buffer); }
    buffer.u8(0);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="UDIntSparseArray">' + [...values].map(([k, v]) => '<Value key="' + k + '">' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 64, disableVlq = false): ValueUDIntSparseArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = new ClrDictionaryMap<number, number>();
    for (let key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count(); key !== 0; key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count()) {
      const item = decodeScalar(Datatype.UDInt, buffer, disableVlq, 0) as number;
      if (value.has(key)) throw Object.assign(new Error(`An item with the same key has already been added. Key: ${key}`), { name: 'ArgumentException' });
      value.set(key, item);
    }
    return new ValueUDIntSparseArray(value, flags);
  }
}
valueDecoders.set(Datatype.UDInt + ':sparse', ValueUDIntSparseArray.deserialize);

export class ValueULInt extends PValue {
  readonly type = Datatype.ULInt;
  value: bigint;
  constructor(value: bigint, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): bigint { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="ULInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueULInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.ULInt, buffer, disableVlq, 0) as bigint;
    return new ValueULInt(value, flags);
  }
}
valueDecoders.set(Datatype.ULInt + ':scalar', ValueULInt.deserialize);

export class ValueULIntArray extends PValue {
  readonly type = Datatype.ULInt;
  value: bigint[] | null;
  constructor(value: bigint[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): bigint[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="ULIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueULIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: bigint[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.ULInt, buffer, disableVlq, 0) as bigint);
    return new ValueULIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.ULInt + ':array', ValueULIntArray.deserialize);

export class ValueSInt extends PValue {
  readonly type = Datatype.SInt;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="SInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueSInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.SInt, buffer, disableVlq, 0) as number;
    return new ValueSInt(value, flags);
  }
}
valueDecoders.set(Datatype.SInt + ':scalar', ValueSInt.deserialize);

export class ValueSIntArray extends PValue {
  readonly type = Datatype.SInt;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="SIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueSIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.SInt, buffer, disableVlq, 0) as number);
    return new ValueSIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.SInt + ':array', ValueSIntArray.deserialize);

export class ValueInt extends PValue {
  readonly type = Datatype.Int;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="Int">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.Int, buffer, disableVlq, 0) as number;
    return new ValueInt(value, flags);
  }
}
valueDecoders.set(Datatype.Int + ':scalar', ValueInt.deserialize);

export class ValueIntArray extends PValue {
  readonly type = Datatype.Int;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="IntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.Int, buffer, disableVlq, 0) as number);
    return new ValueIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.Int + ':array', ValueIntArray.deserialize);

export class ValueDInt extends PValue {
  readonly type = Datatype.DInt;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="DInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueDInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.DInt, buffer, disableVlq, 0) as number;
    return new ValueDInt(value, flags);
  }
}
valueDecoders.set(Datatype.DInt + ':scalar', ValueDInt.deserialize);

export class ValueDIntArray extends PValue {
  readonly type = Datatype.DInt;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="DIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueDIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.DInt, buffer, disableVlq, 0) as number);
    return new ValueDIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.DInt + ':array', ValueDIntArray.deserialize);

export class ValueDIntSparseArray extends PValue {
  readonly type = Datatype.DInt;
  value: Map<number, number> | null;
  constructor(value: Map<number, number> | null, flags = 64) {
    super(flags);
    this.value = value === null ? null : new ClrDictionaryMap(value);
  }
  getValue(): Map<number, number> | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    for (const [key, value] of values) { buffer.vlq(key); encodeScalar(this.type, value, buffer); }
    buffer.u8(0);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="DIntSparseArray">' + [...values].map(([k, v]) => '<Value key="' + k + '">' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 64, disableVlq = false): ValueDIntSparseArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = new ClrDictionaryMap<number, number>();
    for (let key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count(); key !== 0; key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count()) {
      const item = decodeScalar(Datatype.DInt, buffer, disableVlq, 0) as number;
      if (value.has(key)) throw Object.assign(new Error(`An item with the same key has already been added. Key: ${key}`), { name: 'ArgumentException' });
      value.set(key, item);
    }
    return new ValueDIntSparseArray(value, flags);
  }
}
valueDecoders.set(Datatype.DInt + ':sparse', ValueDIntSparseArray.deserialize);

export class ValueLInt extends PValue {
  readonly type = Datatype.LInt;
  value: bigint;
  constructor(value: bigint, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): bigint { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="LInt">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueLInt {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.LInt, buffer, disableVlq, 0) as bigint;
    return new ValueLInt(value, flags);
  }
}
valueDecoders.set(Datatype.LInt + ':scalar', ValueLInt.deserialize);

export class ValueLIntArray extends PValue {
  readonly type = Datatype.LInt;
  value: bigint[] | null;
  constructor(value: bigint[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): bigint[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="LIntArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueLIntArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: bigint[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.LInt, buffer, disableVlq, 0) as bigint);
    return new ValueLIntArray(value, flags);
  }
}
valueDecoders.set(Datatype.LInt + ':array', ValueLIntArray.deserialize);

export class ValueByte extends PValue {
  readonly type = Datatype.Byte;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="Byte">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueByte {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.Byte, buffer, disableVlq, 0) as number;
    return new ValueByte(value, flags);
  }
}
valueDecoders.set(Datatype.Byte + ':scalar', ValueByte.deserialize);

export class ValueByteArray extends PValue {
  readonly type = Datatype.Byte;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="ByteArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueByteArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.Byte, buffer, disableVlq, 0) as number);
    return new ValueByteArray(value, flags);
  }
}
valueDecoders.set(Datatype.Byte + ':array', ValueByteArray.deserialize);

export class ValueWord extends PValue {
  readonly type = Datatype.Word;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="Word">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueWord {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.Word, buffer, disableVlq, 0) as number;
    return new ValueWord(value, flags);
  }
}
valueDecoders.set(Datatype.Word + ':scalar', ValueWord.deserialize);

export class ValueWordArray extends PValue {
  readonly type = Datatype.Word;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="WordArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueWordArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.Word, buffer, disableVlq, 0) as number);
    return new ValueWordArray(value, flags);
  }
}
valueDecoders.set(Datatype.Word + ':array', ValueWordArray.deserialize);

export class ValueDWord extends PValue {
  readonly type = Datatype.DWord;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="DWord">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueDWord {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.DWord, buffer, disableVlq, 0) as number;
    return new ValueDWord(value, flags);
  }
}
valueDecoders.set(Datatype.DWord + ':scalar', ValueDWord.deserialize);

export class ValueDWordArray extends PValue {
  readonly type = Datatype.DWord;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="DWordArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueDWordArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.DWord, buffer, disableVlq, 0) as number);
    return new ValueDWordArray(value, flags);
  }
}
valueDecoders.set(Datatype.DWord + ':array', ValueDWordArray.deserialize);

export class ValueLWord extends PValue {
  readonly type = Datatype.LWord;
  value: bigint;
  constructor(value: bigint, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): bigint { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="LWord">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueLWord {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.LWord, buffer, disableVlq, 0) as bigint;
    return new ValueLWord(value, flags);
  }
}
valueDecoders.set(Datatype.LWord + ':scalar', ValueLWord.deserialize);

export class ValueLWordArray extends PValue {
  readonly type = Datatype.LWord;
  value: bigint[] | null;
  constructor(value: bigint[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): bigint[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="LWordArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueLWordArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: bigint[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.LWord, buffer, disableVlq, 0) as bigint);
    return new ValueLWordArray(value, flags);
  }
}
valueDecoders.set(Datatype.LWord + ':array', ValueLWordArray.deserialize);

export class ValueReal extends PValue {
  readonly type = Datatype.Real;
  private storedValue: number;
  get value(): number { return this.storedValue; }
  constructor(value: number, flags = 0) {
    super(flags);
    this.storedValue = Number.isNaN(value) ? value : Math.fround(value);
  }
  getValue(): number { return this.storedValue; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.storedValue, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="Real">' + formatGeneralSingle(this.storedValue) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueReal {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.Real, buffer, disableVlq, 0) as number;
    return new ValueReal(value, flags);
  }
}
valueDecoders.set(Datatype.Real + ':scalar', ValueReal.deserialize);

export class ValueRealArray extends PValue {
  readonly type = Datatype.Real;
  private storedValue: number[] | null;
  get value(): number[] | null { return this.storedValue; }
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.storedValue = value === null ? null : copyNumberArray(value, true);
  }
  getValue(): number[] | null { return this.storedValue; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.storedValue);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.storedValue); return '<Value type ="RealArray" size="' + values.length + '">' + values.map(v => '<Value>' + formatGeneralSingle(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueRealArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) appendNumberPreservingNaN(value, decodeScalar(Datatype.Real, buffer, disableVlq, 0) as number);
    return new ValueRealArray(value, flags);
  }
}
valueDecoders.set(Datatype.Real + ':array', ValueRealArray.deserialize);

export class ValueLReal extends PValue {
  readonly type = Datatype.LReal;
  private storedValue: number;
  get value(): number { return this.storedValue; }
  constructor(value: number, flags = 0) {
    super(flags);
    this.storedValue = value;
  }
  getValue(): number { return this.storedValue; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.storedValue, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="LReal">' + formatGeneralDouble(this.storedValue) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueLReal {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.LReal, buffer, disableVlq, 0) as number;
    return new ValueLReal(value, flags);
  }
}
valueDecoders.set(Datatype.LReal + ':scalar', ValueLReal.deserialize);

export class ValueLRealArray extends PValue {
  readonly type = Datatype.LReal;
  private storedValue: number[] | null;
  get value(): number[] | null { return this.storedValue; }
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.storedValue = value === null ? null : copyNumberArray(value);
  }
  getValue(): number[] | null { return this.storedValue; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.storedValue);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.storedValue); return '<Value type ="LRealArray" size="' + values.length + '">' + values.map(v => '<Value>' + formatGeneralDouble(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueLRealArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) appendNumberPreservingNaN(value, decodeScalar(Datatype.LReal, buffer, disableVlq, 0) as number);
    return new ValueLRealArray(value, flags);
  }
}
valueDecoders.set(Datatype.LReal + ':array', ValueLRealArray.deserialize);

export class ValueRID extends PValue {
  readonly type = Datatype.RID;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="RID">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueRID {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.RID, buffer, disableVlq, 0) as number;
    return new ValueRID(value, flags);
  }
}
valueDecoders.set(Datatype.RID + ':scalar', ValueRID.deserialize);

export class ValueRIDArray extends PValue {
  readonly type = Datatype.RID;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="RIDArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueRIDArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.RID, buffer, disableVlq, 0) as number);
    return new ValueRIDArray(value, flags);
  }
}
valueDecoders.set(Datatype.RID + ':array', ValueRIDArray.deserialize);

export class ValueAID extends PValue {
  readonly type = Datatype.AID;
  value: number;
  constructor(value: number, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): number { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="AID">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueAID {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.AID, buffer, disableVlq, 0) as number;
    return new ValueAID(value, flags);
  }
}
valueDecoders.set(Datatype.AID + ':scalar', ValueAID.deserialize);

export class ValueAIDArray extends PValue {
  readonly type = Datatype.AID;
  value: number[] | null;
  constructor(value: number[] | null, flags = 16) {
    super(flags);
    this.value = value === null ? null : [...value];
  }
  getValue(): number[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="AIDArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 16, disableVlq = false): ValueAIDArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: number[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.AID, buffer, disableVlq, 0) as number);
    return new ValueAIDArray(value, flags);
  }
}
valueDecoders.set(Datatype.AID + ':array', ValueAIDArray.deserialize);

export class ValueWString extends PValue {
  readonly type = Datatype.WString;
  value: string | null;
  constructor(value: string | null, flags = 0) {
    super(flags);
    this.value = value;
  }
  getValue(): string | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    
    encodeScalar(this.type, this.value, buffer);
    return buffer.length - start;
  }
  toString(): string { return '<Value type="WString">' + diagnostic(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueWString {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = decodeScalar(Datatype.WString, buffer, disableVlq, 0) as string | null;
    return new ValueWString(value, flags);
  }
}
valueDecoders.set(Datatype.WString + ':scalar', ValueWString.deserialize);

export class ValueWStringArray extends PValue {
  readonly type = Datatype.WString;
  value: (string | null)[] | null;
  constructor(value: (string | null)[] | null, flags = 32) {
    super(flags);
    this.value = value === null ? null : value;
  }
  getValue(): (string | null)[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    buffer.vlq(values.length);
    for (let i = 0; i < values.length; i++) encodeScalar(this.type, values[i], buffer);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="WStringArray" size="' + values.length + '">' + values.map(v => '<Value>' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 32, disableVlq = false): ValueWStringArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const value: (string | null)[] = [];
    for (let i = 0; i < size; i++) value.push(decodeScalar(Datatype.WString, buffer, disableVlq, 0) as string | null);
    return new ValueWStringArray(value, flags);
  }
}
valueDecoders.set(Datatype.WString + ':array', ValueWStringArray.deserialize);

export class ValueWStringSparseArray extends PValue {
  readonly type = Datatype.WString;
  value: Map<number, string | null> | null;
  constructor(value: Map<number, string | null> | null, flags = 64) {
    super(flags);
    this.value = value === null ? null : new ClrDictionaryMap(value);
  }
  getValue(): Map<number, string | null> | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const values = requireClrReference(this.value);
    for (const [key, value] of values) { buffer.vlq(key); encodeScalar(this.type, value, buffer); }
    buffer.u8(0);
    return buffer.length - start;
  }
  toString(): string { const values = requireClrReference(this.value); return '<Value type ="WStringSparseArray">' + [...values].map(([k, v]) => '<Value key="' + k + '">' + diagnostic(v) + '</Value>').join('') + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 64, disableVlq = false): ValueWStringSparseArray {
    if (typeof flags === 'boolean') throw new TypeError('Concrete value decoders require flags; use PValue.deserialize for a complete header');
    const value = new ClrDictionaryMap<number, string | null>();
    for (let key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count(); key !== 0; key = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count()) {
      const item = decodeScalar(Datatype.WString, buffer, disableVlq, 0) as string | null;
      if (value.has(key)) throw Object.assign(new Error(`An item with the same key has already been added. Key: ${key}`), { name: 'ArgumentException' });
      value.set(key, item);
    }
    return new ValueWStringSparseArray(value, flags);
  }
}
valueDecoders.set(Datatype.WString + ':sparse', ValueWStringSparseArray.deserialize);
