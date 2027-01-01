// Port of Core/PValue.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Reader, Writer, ProtocolError } from '../binary.js';
import type { PValue as WireValue } from '../values.js';
import type { IS7pSerialize } from './serialize.js';
import { Datatype } from '../constants.js';
import { S7p } from './s7p.js';

export abstract class PValue implements WireValue, IS7pSerialize {
  protected static readonly flagsArray = 0x10;
  protected static readonly flagsAddressArray = 0x20;
  protected static readonly flagsSparseArray = 0x40;
  abstract readonly type: number;
  abstract value: WireValue['value'];
  constructor(public flags = 0) {}
  abstract serialize(buffer: Writer): number;
  // Classes without a diagnostic override inherit System.Object.ToString in C#.
  toString(): string { return 'S7CommPlusDriver.' + this.constructor.name; }
  isArray(): boolean { return (this.flags & PValue.flagsArray) !== 0; }
  isAddressArray(): boolean { return (this.flags & PValue.flagsAddressArray) !== 0; }
  isSparseArray(): boolean { return (this.flags & PValue.flagsSparseArray) !== 0; }

  static deserialize(buffer: Reader, disableVlq = false): PValue {
    // System-event headers interleave a reserved byte before each header byte.
    if (disableVlq) S7p.decodeByte(buffer);
    const flags = S7p.decodeByte(buffer).value;
    if (disableVlq) S7p.decodeByte(buffer);
    const datatype = S7p.decodeByte(buffer).value;
    if (datatype === Datatype.Blob) {
      const bits = flags & (PValue.flagsArray | PValue.flagsAddressArray | PValue.flagsSparseArray);
      if ((bits & (bits - 1)) !== 0)
        throw Object.assign(new ProtocolError(`Conflicting BLOB array flags 0x${flags.toString(16).toUpperCase()}.`), { name: 'InvalidDataException' });
    }
    const shape = flags & 0x30 ? 'array' : flags & 0x40 ? 'sparse' : 'scalar';
    const decoder = valueDecoders.get(`${datatype}:${shape}`);
    if (!decoder) throw PValue.createUnsupportedDatatypeException(buffer, flags, datatype);
    return decoder(buffer, flags, disableVlq);
  }
  private static createUnsupportedDatatypeException(buffer: Reader, flags: number, datatype: number): ProtocolError {
    const hex = (value: number) => value.toString(16).toUpperCase().padStart(2, '0');
    return Object.assign(new ProtocolError(`Unsupported S7CommPlus value datatype 0x${hex(datatype)} with flags 0x${hex(flags)} at PDU offset ${buffer.offset} of ${buffer.buffer.length}.`), { name: 'NotSupportedException' });
  }
}

/** Registration keeps the base independent of concrete class module initialization. */
export const valueDecoders = new Map<string, (buffer: Reader, flags: number, disableVlq: boolean) => PValue>();
