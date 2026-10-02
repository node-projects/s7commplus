import { inflateSync } from 'node:zlib';
import { compressedHzTable, hzAliases } from './hz-encoding-table.js';
import { compressedIso2022KrTable, iso2022KrAliases } from './iso2022-kr-table.js';
import { compressedIso2022JpTables, iso2022JpAliases, halfToFullWidthKana } from './iso2022-jp-tables.js';

enum Iso2022Mode { HalfwidthKatakana = 0, Jis0208 = 1, Ascii = 11, IncompleteEscape = -1, InvalidEscape = -2, Noop = -3 }

// ISO2022Encoding counterpart. HZ/Japanese/Korean conversions preserve C# mode changes,
// legacy permissive decoder branches and fresh state on each tag conversion.
export class Iso2022Encoding {
  private static readonly instances = new Map<number, Iso2022Encoding>();
  private readonly encode: Buffer;
  private readonly ascii: Buffer;
  private readonly two: Buffer;
  private readonly half?: Buffer;
  private constructor(private readonly codePage: number) {
    const table = Object.hasOwn(compressedIso2022JpTables, codePage) ? compressedIso2022JpTables[codePage]
      : codePage === 50225 ? compressedIso2022KrTable : compressedHzTable;
    const expand = (field: string) => inflateSync(Buffer.from(table[field], 'base64'));
    // C# uses the same underlying half-width map for all Japanese variants;
    // 50220 performs the full-width conversion in its encoder branch.
    this.encode = codePage === 50220 ? inflateSync(Buffer.from(compressedIso2022JpTables[50221].encode, 'base64')) : expand('encode');
    this.ascii = expand('ascii'); this.two = expand('two');
    if (Object.hasOwn(compressedIso2022JpTables, codePage)) this.half = expand('half');
  }
  static getEncoding(name: string): Iso2022Encoding | undefined {
    if (Object.hasOwn(iso2022JpAliases, name)) return this.getCodePage(iso2022JpAliases[name]);
    if (iso2022KrAliases.includes(name)) return this.getCodePage(50225);
    if (!hzAliases.includes(name)) return undefined;
    return this.getCodePage(52936);
  }
  static getCodePage(codePage: number): Iso2022Encoding {
    if (![50220, 50221, 50222, 50225, 52936].includes(codePage)) throw new RangeError(`Unsupported ISO-2022 code page: ${codePage}`);
    let encoding = this.instances.get(codePage);
    if (!encoding) { encoding = new Iso2022Encoding(codePage); this.instances.set(codePage, encoding); }
    return encoding;
  }
  getBytes(value: string): Buffer {
    return this.codePage <= 50222 ? this.getBytesCp5022xJp(value) : this.codePage === 50225 ? this.getBytesCp50225Kr(value) : this.getBytesCp52936(value);
  }
  getString(value: Uint8Array): string {
    return this.codePage <= 50222 ? this.getCharsCp5022xJp(value) : this.codePage === 50225 ? this.getCharsCp50225Kr(value) : this.getCharsCp52936(value);
  }
  private getBytesCp5022xJp(value: string): Buffer {
    const bytes: number[] = []; let currentMode = Iso2022Mode.Ascii, shiftInMode = Iso2022Mode.Ascii;
    for (let i = 0; i < value.length; i++) {
      let mapped = this.encode.readUInt16LE(value.charCodeAt(i) * 2), lead = mapped >>> 8, trail = mapped & 255;
      if (lead === 0x10 && this.codePage === 50220) {
        mapped = halfToFullWidthKana[trail - 0x21] ?? 63; lead = mapped >>> 8; trail = mapped & 255;
      }
      if (lead === 0x10) {
        if (currentMode !== Iso2022Mode.HalfwidthKatakana) {
          if (this.codePage === 50222) { bytes.push(0x0e); shiftInMode = currentMode; }
          else bytes.push(0x1b, 0x28, 0x49);
          currentMode = Iso2022Mode.HalfwidthKatakana;
        }
        bytes.push(trail & 0x7f); continue;
      }
      if (this.codePage === 50222 && currentMode === Iso2022Mode.HalfwidthKatakana) { bytes.push(0x0f); currentMode = shiftInMode; }
      if (lead !== 0) {
        if (currentMode !== Iso2022Mode.Jis0208) { bytes.push(0x1b, 0x24, 0x42); currentMode = Iso2022Mode.Jis0208; }
        bytes.push(lead, trail);
      } else {
        if (currentMode !== Iso2022Mode.Ascii) { bytes.push(0x1b, 0x28, 0x42); currentMode = Iso2022Mode.Ascii; }
        bytes.push(trail);
      }
    }
    if (this.codePage === 50222 && currentMode === Iso2022Mode.HalfwidthKatakana) { bytes.push(0x0f); currentMode = shiftInMode; }
    if (currentMode !== Iso2022Mode.Ascii) bytes.push(0x1b, 0x28, 0x42);
    return Buffer.from(bytes);
  }
  private static checkEscapeSequenceJp(bytes: readonly number[]): Iso2022Mode {
    if (bytes[0] !== 0x1b) return Iso2022Mode.InvalidEscape;
    if (bytes.length < 3) return Iso2022Mode.IncompleteEscape;
    if (bytes[1] === 0x28) {
      if ([0x42, 0x48, 0x4a].includes(bytes[2])) return Iso2022Mode.Ascii;
      if (bytes[2] === 0x49) return Iso2022Mode.HalfwidthKatakana;
    } else if (bytes[1] === 0x24) {
      if (bytes[2] === 0x40 || bytes[2] === 0x42) return Iso2022Mode.Jis0208;
      if (bytes.length < 4) return Iso2022Mode.IncompleteEscape;
      if (bytes[2] === 0x28 && bytes[3] === 0x44) return Iso2022Mode.Jis0208;
    } else if (bytes[1] === 0x26 && bytes[2] === 0x40) return Iso2022Mode.Noop;
    return Iso2022Mode.InvalidEscape;
  }
  private getCharsCp5022xJp(value: Uint8Array): string {
    let currentMode = Iso2022Mode.Ascii, shiftInMode = Iso2022Mode.Ascii, result = '', offset = 0;
    const escapeBytes: number[] = [];
    while (offset < value.length || escapeBytes.length > 0) {
      let ch: number;
      if (escapeBytes.length > 0) {
        if (escapeBytes[0] === 0x1b && offset < value.length) {
          escapeBytes.push(value[offset++]); const modeReturn = Iso2022Encoding.checkEscapeSequenceJp(escapeBytes);
          if (modeReturn !== Iso2022Mode.InvalidEscape) {
            if (modeReturn !== Iso2022Mode.IncompleteEscape) { escapeBytes.length = 0; currentMode = shiftInMode = modeReturn; }
            continue;
          }
        }
        ch = Iso2022Encoding.decrementEscapeBytes(escapeBytes);
      } else { ch = value[offset++]; if (ch === 0x1b) { escapeBytes.push(ch); continue; } }
      if (ch === 0x0e) { shiftInMode = currentMode; currentMode = Iso2022Mode.HalfwidthKatakana; continue; }
      if (ch === 0x0f) { currentMode = shiftInMode; continue; }
      let bytes = ch, twoBytes = false;
      if (currentMode === Iso2022Mode.Jis0208) {
        if (escapeBytes.length > 0) {
          if (escapeBytes[0] !== 0x1b) { bytes = (ch << 8) | Iso2022Encoding.decrementEscapeBytes(escapeBytes); twoBytes = true; }
        } else if (offset < value.length) { bytes = (ch << 8) | value[offset++]; twoBytes = true; }
        // Japanese default decoder best-fit fallback is U+30FB.
        else { result += '\u30fb'; break; }
        if (twoBytes && (bytes & 0xff00) === 0x2a00) bytes = 0x1000 | (bytes & 255);
      } else if (bytes >= 0xa1 && bytes <= 0xdf) bytes = (bytes | 0x1000) & 0xff7f;
      else if (currentMode === Iso2022Mode.HalfwidthKatakana) bytes |= 0x1000;
      result += String.fromCharCode((bytes >>> 8) === 0x10 ? this.half!.readUInt16LE((bytes & 255) * 2)
        : bytes < 256 ? this.ascii.readUInt16LE(bytes * 2) : this.two.readUInt16LE(bytes * 2));
    }
    return result;
  }
  private getBytesCp50225Kr(value: string): Buffer {
    const bytes: number[] = []; let currentMode = false, shiftOutMode = false;
    for (let i = 0; i < value.length; i++) {
      const mapped = this.encode.readUInt16LE(value.charCodeAt(i) * 2), lead = mapped >>> 8, trail = mapped & 255;
      if (lead !== 0) {
        if (!shiftOutMode) { bytes.push(0x1b, 0x24, 0x29, 0x43); shiftOutMode = true; }
        if (!currentMode) { bytes.push(0x0e); currentMode = true; }
        bytes.push(lead, trail);
      } else {
        if (currentMode) { bytes.push(0x0f); currentMode = false; }
        bytes.push(trail);
      }
    }
    if (currentMode) bytes.push(0x0f);
    return Buffer.from(bytes);
  }
  private static checkEscapeSequenceKr(bytes: readonly number[]): 'incomplete' | 'invalid' | 'kr' {
    if (bytes[0] !== 0x1b) return 'invalid';
    if (bytes.length < 4) return 'incomplete';
    return bytes[1] === 0x24 && bytes[2] === 0x29 && bytes[3] === 0x43 ? 'kr' : 'invalid';
  }
  private static decrementEscapeBytes(bytes: number[]): number { return bytes.shift()!; }
  private getCharsCp50225Kr(value: Uint8Array): string {
    let currentMode = false, result = '', offset = 0;
    const escapeBytes: number[] = [];
    while (offset < value.length || escapeBytes.length > 0) {
      let ch: number;
      if (escapeBytes.length > 0) {
        if (escapeBytes[0] === 0x1b && offset < value.length) {
          escapeBytes.push(value[offset++]);
          const modeReturn = Iso2022Encoding.checkEscapeSequenceKr(escapeBytes);
          if (modeReturn !== 'invalid') {
            if (modeReturn !== 'incomplete') escapeBytes.length = 0;
            continue;
          }
        }
        ch = Iso2022Encoding.decrementEscapeBytes(escapeBytes);
      } else {
        ch = value[offset++];
        if (ch === 0x1b) { escapeBytes.push(ch); continue; }
      }
      if (ch === 0x0e) { currentMode = true; continue; }
      if (ch === 0x0f) { currentMode = false; continue; }
      let bytes = ch;
      if (currentMode && ch !== 0x20 && ch !== 0x09 && ch !== 0x0a) {
        if (escapeBytes.length > 0) {
          if (escapeBytes[0] !== 0x1b) bytes = (ch << 8) | Iso2022Encoding.decrementEscapeBytes(escapeBytes);
        } else if (offset < value.length) bytes = (ch << 8) | value[offset++];
        else { result += '?'; break; }
      }
      result += String.fromCharCode(bytes < 256 ? this.ascii.readUInt16LE(bytes * 2) : this.two.readUInt16LE(bytes * 2));
    }
    return result;
  }
  private getBytesCp52936(value: string): Buffer {
    const bytes: number[] = []; let currentMode = false;
    for (let i = 0; i < value.length; i++) {
      const mapped = this.encode.readUInt16LE(value.charCodeAt(i) * 2), lead = mapped >>> 8, trail = mapped & 255;
      if (lead !== 0) {
        if (!currentMode) { bytes.push(0x7e, 0x7b); currentMode = true; }
        bytes.push(lead, trail);
      } else {
        if (currentMode) { bytes.push(0x7e, 0x7d); currentMode = false; }
        if (trail === 0x7e) bytes.push(0x7e);
        bytes.push(trail);
      }
    }
    if (currentMode) bytes.push(0x7e, 0x7d);
    return Buffer.from(bytes);
  }
  private getCharsCp52936(value: Uint8Array): string {
    let currentMode = false, result = '';
    for (let i = 0; i < value.length;) {
      let ch = value[i++];
      if (ch === 0x7e) {
        if (i === value.length) { result += '?'; break; }
        const next = value[i++];
        if (next === 0x7e && !currentMode) { result += '~'; continue; }
        if (next === 0x7b) { currentMode = true; continue; }
        if (next === 0x7d) { currentMode = false; continue; }
        if (next === 0x0a) continue;
        // Unknown escape: retry the second byte and use '~' as ordinary input.
        i--; ch = 0x7e;
      }
      if (currentMode && ch >= 0x20) {
        if (i === value.length) { result += '?'; break; }
        const ch2 = value[i++];
        if (ch === 0x20 && ch2 !== 0) { result += String.fromCharCode(ch2); continue; }
        let pair = (ch << 8) | ch2;
        if (!(ch >= 0x21 && ch <= 0x77 && ch2 >= 0x21 && ch2 <= 0x7e)
          && !(ch >= 0xa1 && ch <= 0xf7 && ch2 >= 0xa1 && ch2 <= 0xfe)) {
          if (ch2 === 0x20 && ch >= 0x21 && ch <= 0x7d) pair = 0x2121;
          else { result += '?'; continue; }
        }
        result += String.fromCharCode(this.two.readUInt16LE((pair | 0x8080) * 2));
      } else result += String.fromCharCode(this.ascii.readUInt16LE(ch * 2));
    }
    return result;
  }
}
