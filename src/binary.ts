// Port of Core/S7p.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { S7p } from './core/s7p.js';
export class ProtocolError extends Error {
  constructor(message: string) { super(message); this.name = 'ProtocolError'; }
}

export function integer(value: number, max: number, name = 'value'): number {
  if (!Number.isInteger(value) || value < 0 || value > max) throw new RangeError(`${name} out of range`);
  return value;
}

export class Writer {
  private chunks: Buffer[] = [];
  private size = 0;
  get length(): number { return this.size; }
  bytes(value: Uint8Array): this { this.chunks.push(Buffer.from(value)); this.size += value.length; return this; }
  u8(value: number): this { return this.bytes(Buffer.from([integer(value, 255)])); }
  u16(value: number): this { const b = Buffer.alloc(2); b.writeUInt16BE(value); return this.bytes(b); }
  u32(value: number): this { const b = Buffer.alloc(4); b.writeUInt32BE(value); return this.bytes(b); }
  u64(value: bigint): this { const b = Buffer.alloc(8); b.writeBigUInt64BE(value); return this.bytes(b); }
  vlq(value: number | bigint, bits: 32 | 64 = 32, signed = false): this {
    if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new RangeError('Use bigint for 64-bit integers');
    const n = BigInt(value);
    const bound = 1n << BigInt(signed ? bits - 1 : bits);
    if (n < (signed ? -bound : 0n) || n >= bound) throw new RangeError('VLQ out of range');
    if (bits === 64) {
      if (signed) S7p.encodeInt64Vlq(this, n); else S7p.encodeUInt64Vlq(this, n);
    } else {
      if (signed) S7p.encodeInt32Vlq(this, Number(n)); else S7p.encodeUInt32Vlq(this, Number(n));
    }
    return this;
  }
  build(): Buffer { return Buffer.concat(this.chunks); }
}

export class Reader {
  offset = 0;
  constructor(readonly buffer: Buffer) {}
  get remaining(): number { return this.buffer.length - this.offset; }
  bytes(length: number): Buffer {
    integer(length, this.remaining, 'length');
    const value = this.buffer.subarray(this.offset, this.offset + length); this.offset += length; return value;
  }
  u8(): number { if (!this.remaining) throw new ProtocolError('Truncated PDU'); return this.buffer[this.offset++]; }
  u16(): number { return this.bytes(2).readUInt16BE(); }
  u16LE(): number { return this.bytes(2).readUInt16LE(); }
  u32(): number { return this.bytes(4).readUInt32BE(); }
  u32LE(): number { return this.bytes(4).readUInt32LE(); }
  i32LE(): number { return this.bytes(4).readInt32LE(); }
  u64(): bigint { return this.bytes(8).readBigUInt64BE(); }
  vlq(bits: 32 | 64 = 32, signed = false): bigint {
    if (bits === 64) return (signed ? S7p.decodeInt64Vlq(this) : S7p.decodeUInt64Vlq(this)).value;
    return BigInt((signed ? S7p.decodeInt32Vlq(this) : S7p.decodeUInt32Vlq(this)).value);
  }
  count(): number { return Number(this.vlq()); }
}
