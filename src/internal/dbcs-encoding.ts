import { inflateSync } from 'node:zlib';
import { compressedDbcsTables, dbcsEncodingAliases } from './dbcs-encoding-tables.js';

// Native DBCSCodePageEncoding counterpart. Each call starts with a fresh decoder.
export class DbcsEncoding {
  private static readonly instances = new Map<number, DbcsEncoding>();
  private readonly encode: Buffer;
  private readonly single: Buffer;
  private readonly leads: Buffer;
  private readonly pairs: Buffer;
  private readonly flags: Buffer;
  private constructor(codePage: number) {
    const table = compressedDbcsTables[codePage];
    const expand = (field: string) => inflateSync(Buffer.from(table[field], 'base64'));
    this.encode = expand('encode'); this.single = expand('single'); this.leads = expand('leads');
    this.pairs = expand('pairs'); this.flags = expand('flags');
  }
  static getEncoding(name: string): DbcsEncoding | undefined {
    if (!Object.hasOwn(dbcsEncodingAliases, name)) return undefined;
    return this.getCodePage(dbcsEncodingAliases[name]);
  }
  static getCodePage(codePage: number): DbcsEncoding {
    if (!Object.hasOwn(compressedDbcsTables, codePage)) throw new RangeError(`Unsupported DBCS code page: ${codePage}`);
    let encoding = this.instances.get(codePage);
    if (!encoding) { encoding = new DbcsEncoding(codePage); this.instances.set(codePage, encoding); }
    return encoding;
  }
  getBytes(value: string): Buffer {
    const result = Buffer.alloc(value.length * 2); let offset = 0;
    for (let i = 0; i < value.length; i++) {
      const encoded = this.encode.readUInt16LE(value.charCodeAt(i) * 2);
      if (encoded > 255) result[offset++] = encoded >>> 8;
      result[offset++] = encoded & 255;
    }
    return result.subarray(0, offset);
  }
  getString(value: Uint8Array): string {
    let result = '';
    for (let i = 0; i < value.length;) {
      const first = value[i];
      if (this.leads[first] && i + 1 < value.length) {
        const pair = (first << 8) | value[i + 1], flags = this.flags[pair], packed = this.pairs.readUInt32LE(pair * 4);
        const count = flags & 3;
        if (count > 0) result += String.fromCharCode(packed & 65535);
        if (count > 1) result += String.fromCharCode(packed >>> 16);
        i += flags >>> 2;
      } else { result += String.fromCharCode(this.single.readUInt16LE(first * 2)); i++; }
    }
    return result;
  }
}
