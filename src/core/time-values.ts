// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer, ProtocolError } from '../binary.js';
import { S7p } from './s7p.js';
import { ensureClrArrayLength } from '../internal/clr-array.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { Datatype } from '../constants.js';
import { PValue, valueDecoders } from './p-value.js';

function flagsNumber(flags: number | boolean): number {
  if (typeof flags !== 'number') throw new TypeError('Payload decoding requires numeric flags');
  return flags;
}

export class ValueTimestamp extends PValue {
  readonly type = Datatype.Timestamp;
  constructor(public value: bigint, flags = 0) { super(flags); }
  getValue(): bigint { return this.value; }
  serialize(buffer: Writer): number {
    buffer.u8(this.flags).u8(this.type).u64(this.value);
    return 10;
  }
  /** C# invariant-culture DateTime layout, with exact nanosecond remainder. */
  static toString(value: bigint): string {
    const seconds = value / 1_000_000_000n;
    let ns = value % 1_000_000_000n;
    const date = new Date(Number(seconds) * 1000);
    const pad = (n: number, width = 2) => String(n).padStart(width, '0');
    const text = `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)} `
      + `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
    let width: number;
    if (ns % 1000n > 0n) width = 9;
    else if (ns % 1_000_000n > 0n) { width = 6; ns /= 1000n; }
    else if (ns > 0n) { width = 3; ns /= 1_000_000n; }
    else return text;
    return text + '.' + ns.toString().padStart(width, '0');
  }
  toString(): string { return '<Value type="Timestamp">' + ValueTimestamp.toString(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0): ValueTimestamp {
    const datatypeFlags = flagsNumber(flags);
    return new ValueTimestamp(S7p.decodeUInt64(buffer).value, datatypeFlags);
  }
}

export class ValueTimestampArray extends PValue {
  readonly type = Datatype.Timestamp;
  constructor(public value: bigint[] | null, flags = 0x10) { super(flags); }
  getValue(): bigint[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const value = requireClrReference(this.value);
    buffer.vlq(value.length);
    for (let i = 0; i < value.length; i++) buffer.u64(value[i]);
    return buffer.length - start;
  }
  toString(): string {
    const values = requireClrReference(this.value);
    let text = '<Value type ="TimestampArray" size="' + values.length + '">';
    for (const value of values) text += '<Value>' + ValueTimestamp.toString(value) + '</Value>';
    return text + '</Value>';
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x10, disableVlq = false): ValueTimestampArray {
    const datatypeFlags = flagsNumber(flags), size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const values: bigint[] = [];
    for (let i = 0; i < size; i++) values.push(S7p.decodeUInt64(buffer).value);
    return new ValueTimestampArray(values, datatypeFlags);
  }
}

export class ValueTimespan extends PValue {
  readonly type = Datatype.Timespan;
  constructor(public value: bigint, flags = 0) { super(flags); }
  getValue(): bigint { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type).vlq(this.value, 64, true);
    return buffer.length - start;
  }
  static toString(value: bigint): string {
    const divs = [86400000000000n, 3600000000000n, 60000000000n, 1000000000n, 1000000n, 1000n, 1n];
    const suffixes = ['d', 'h', 'm', 's', 'ms', 'us', 'ns'];
    const widths = [1, 2, 2, 2, 3, 3, 3];
    let timespan = value;
    if (timespan === 0n) return 'LT#000ns';
    const negative = timespan < 0n;
    let text = negative ? 'LT#-' : 'LT#';
    if (negative) for (let i = 0; i < divs.length; i++) divs[i] = -divs[i];
    for (let i = 0; i < divs.length; i++) {
      const part = timespan / divs[i];
      timespan -= part * divs[i];
      if (part > 0n) {
        text += part.toString().padStart(widths[i], '0') + suffixes[i];
        if ((!negative && timespan > 0n) || (negative && timespan < 0n)) text += '_';
      }
    }
    return text;
  }
  toString(): string { return '<Value type="Timespan">' + ValueTimespan.toString(this.value) + '</Value>'; }
  static deserialize(buffer: Reader, flags: number | boolean = 0, disableVlq = false): ValueTimespan {
    const datatypeFlags = flagsNumber(flags);
    const value = disableVlq ? S7p.decodeInt64(buffer).value : buffer.vlq(64, true);
    return new ValueTimespan(value, datatypeFlags);
  }
}

export class ValueTimespanArray extends PValue {
  readonly type = Datatype.Timespan;
  value: bigint[] | null;
  constructor(value: bigint[] | null, flags = 0x10) { super(flags); this.value = value === null ? null : [...value]; }
  getValue(): bigint[] | null { return this.value; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.u8(this.flags).u8(this.type);
    const value = requireClrReference(this.value);
    buffer.vlq(value.length);
    for (let i = 0; i < value.length; i++) buffer.vlq(value[i], 64, true);
    return buffer.length - start;
  }
  toString(): string {
    const values = requireClrReference(this.value);
    let text = '<Value type ="ValueTimespanArray" size="' + values.length + '">';
    for (const value of values) text += '<Value>' + ValueTimespan.toString(value) + '</Value>';
    return text + '</Value>';
  }
  static deserialize(buffer: Reader, flags: number | boolean = 0x10, disableVlq = false): ValueTimespanArray {
    const datatypeFlags = flagsNumber(flags), size = disableVlq ? S7p.decodeUInt32(buffer).value : buffer.count();
    ensureClrArrayLength(size);
    const values: bigint[] = [];
    for (let i = 0; i < size; i++) values.push(disableVlq ? S7p.decodeInt64(buffer).value : buffer.vlq(64, true));
    return new ValueTimespanArray(values, datatypeFlags);
  }
}
valueDecoders.set(Datatype.Timestamp + ':scalar', ValueTimestamp.deserialize);
valueDecoders.set(Datatype.Timestamp + ':array', ValueTimestampArray.deserialize);
valueDecoders.set(Datatype.Timespan + ':scalar', ValueTimespan.deserialize);
valueDecoders.set(Datatype.Timespan + ':array', ValueTimespanArray.deserialize);
