import { inflateSync } from 'node:zlib';
import { compressedGb18030Table, gb18030Aliases } from './gb18030-encoding-table.js';

// GB18030Encoding counterpart: BMP lookup tables and the C# supplementary
// range arithmetic. Each tag conversion starts with a fresh encoding state.
export class Gb18030Encoding {
  private static instance: Gb18030Encoding | undefined;
  private readonly encode: Buffer;
  private readonly two: Buffer;
  private readonly fourBmp: Buffer;
  private constructor() {
    const expand = (field: string) => inflateSync(Buffer.from(compressedGb18030Table[field], 'base64'));
    this.encode = expand('encode'); this.two = expand('two'); this.fourBmp = expand('fourBmp');
  }
  static getEncoding(name: string): Gb18030Encoding | undefined {
    if (!gb18030Aliases.includes(name)) return undefined;
    return this.instance ??= new Gb18030Encoding();
  }
  private static isGbLeadByte(value: number): boolean { return value >= 0x81 && value <= 0xfe; }
  private static isGbTwoByteTrailing(value: number): boolean { return value >= 0x40 && value <= 0xfe && value !== 0x7f; }
  private static isGbFourByteTrailing(value: number): boolean { return value >= 0x30 && value <= 0x39; }
  private static getFourBytesOffset(first: number, second: number, third: number, fourth: number): number {
    return (((first - 0x81) * 10 + second - 0x30) * 126 + third - 0x81) * 10 + fourth - 0x30;
  }
  getBytes(value: string): Buffer {
    const result = Buffer.alloc(value.length * 4); let offset = 0;
    for (let i = 0; i < value.length; i++) {
      const unit = value.charCodeAt(i), next = value.charCodeAt(i + 1);
      if (unit >= 0xd800 && unit <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
        let index = 0x2e248 + (unit - 0xd800) * 1024 + next - 0xdc00;
        const fourth = index % 10 + 0x30; index = Math.floor(index / 10);
        const third = index % 126 + 0x81; index = Math.floor(index / 126);
        const second = index % 10 + 0x30; index = Math.floor(index / 10);
        result[offset++] = index + 0x81; result[offset++] = second; result[offset++] = third; result[offset++] = fourth;
        i++; continue;
      }
      const packed = this.encode.readUInt32LE(unit * 4);
      if (packed > 65535) { result[offset++] = packed >>> 24; result[offset++] = packed >>> 16 & 255; }
      if (packed > 255) result[offset++] = packed >>> 8 & 255;
      result[offset++] = packed & 255;
    }
    return result.subarray(0, offset);
  }
  getString(value: Uint8Array): string {
    let result = '';
    for (let i = 0; i < value.length;) {
      const first = value[i++];
      if (first <= 0x7f) { result += String.fromCharCode(first); continue; }
      if (Gb18030Encoding.isGbLeadByte(first) && i < value.length) {
        const second = value[i];
        if (Gb18030Encoding.isGbTwoByteTrailing(second)) {
          result += String.fromCharCode(this.two.readUInt16LE(((first << 8) | second) * 2)); i++; continue;
        }
        if (Gb18030Encoding.isGbFourByteTrailing(second)) {
          // C# flushes a truncated four-byte prefix as the first two bytes,
          // then reprocesses any third byte separately.
          if (i + 2 >= value.length) { result += '?'; i++; continue; }
          const third = value[i + 1], fourth = value[i + 2];
          if (Gb18030Encoding.isGbLeadByte(third) && Gb18030Encoding.isGbFourByteTrailing(fourth)) {
            const index = Gb18030Encoding.getFourBytesOffset(first, second, third, fourth);
            result += index <= 0x99fb ? String.fromCharCode(this.fourBmp.readUInt16LE(index * 2))
              : index >= 0x2e248 && index <= 0x12e247 ? String.fromCodePoint(index - 0x2e248 + 0x10000) : '?';
            i += 3; continue;
          }
        }
      }
      // Invalid sequences consume the first byte and retry following bytes.
      result += '?';
    }
    return result;
  }
}
