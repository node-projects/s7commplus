// Port of Core/Utils.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { decodeText } from '../internal/text-encoding.js';

export class Utils {
  static hexDump(bytes: Uint8Array | null, bytesPerLine = 16): string {
    if (bytes === null) return '<null>';
    if (!Number.isInteger(bytesPerLine) || bytesPerLine <= 0) throw new RangeError('Invalid bytes per line');
    const hexChars = '0123456789ABCDEF';
    const firstHexColumn = 8 + 3;
    const firstCharColumn = firstHexColumn + bytesPerLine * 3 + Math.trunc((bytesPerLine - 1) / 8) + 2;
    const line = Array.from(' '.repeat(firstCharColumn + bytesPerLine) + EOL);
    let result = '';
    for (let i = 0; i < bytes.length; i += bytesPerLine) {
      for (let n = 0; n < 8; n++) line[n] = hexChars[(i >>> (28 - n * 4)) & 15];
      let hexColumn = firstHexColumn, charColumn = firstCharColumn;
      for (let j = 0; j < bytesPerLine; j++) {
        if (j > 0 && (j & 7) === 0) hexColumn++;
        if (i + j >= bytes.length) {
          line[hexColumn] = ' '; line[hexColumn + 1] = ' '; line[charColumn] = ' ';
        } else {
          const b = bytes[i + j];
          line[hexColumn] = hexChars[b >>> 4]; line[hexColumn + 1] = hexChars[b & 15];
          line[charColumn] = b < 32 ? '·' : String.fromCharCode(b);
        }
        hexColumn += 3; charColumn++;
      }
      result += line.join('');
    }
    return result;
  }
  /** UTC .NET ticks, matching the native alarm/metadata DateTime representation. */
  static dtFromValueTimestamp(value: bigint): bigint {
    if (value < 0n || value > 0xffffffffffffffffn) throw new RangeError('Timestamp must fit UInt64');
    return value / 100n + 621355968000000000n;
  }
  private static view(array: Uint8Array, pos: number, length: number): DataView {
    if (!Number.isInteger(pos) || pos < 0 || pos + length > array.length) throw new RangeError('Invalid byte range');
    return new DataView(array.buffer, array.byteOffset + pos, length);
  }
  static getUInt8(array: Uint8Array, pos: number): number { return this.view(array, pos, 1).getUint8(0); }
  static getUInt16LE(array: Uint8Array, pos: number): number { return this.view(array, pos, 2).getUint16(0, true); }
  static getUInt16(array: Uint8Array, pos: number): number { return this.view(array, pos, 2).getUint16(0); }
  static getInt16(array: Uint8Array, pos: number): number { return this.view(array, pos, 2).getInt16(0); }
  static getUInt32LE(array: Uint8Array, pos: number): number { return this.view(array, pos, 4).getUint32(0, true); }
  static getUInt32(array: Uint8Array, pos: number): number { return this.view(array, pos, 4).getUint32(0); }
  static getInt32(array: Uint8Array, pos: number): number { return this.view(array, pos, 4).getInt32(0); }
  static getFloat(array: Uint8Array, pos: number): number { return this.view(array, pos, 4).getFloat32(0); }
  static getDouble(array: Uint8Array, pos: number): number { return this.view(array, pos, 8).getFloat64(0); }
  static getUtfString(array: Uint8Array, pos: number, length: number): string {
    this.view(array, pos, length);
    return decodeText(array.subarray(pos, pos + length), 'utf-8');
  }
}
