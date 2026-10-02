import { unicodeToIndicChar, secondIndicByte, indicMappingIndex, indicMapping, isciiAliases, isciiFallbacks } from './iscii-encoding-tables.js';

// ISCIIEncoding counterpart: script selection and special-character states
// follow the C# GetBytes/GetChars algorithms. Each tag call flushes fresh state.
export class IsciiEncoding {
  private static readonly instances = new Map<number, IsciiEncoding>();
  private readonly defaultCodePage: number;
  private readonly encoderFallback: Buffer;
  private readonly decoderFallback: string;
  private constructor(codePage: number) {
    this.defaultCodePage = codePage - 57000;
    this.encoderFallback = Buffer.from(isciiFallbacks[codePage].encoderHex, 'hex');
    this.decoderFallback = String.fromCharCode(...isciiFallbacks[codePage].decoderUnits);
  }
  static getEncoding(name: string): IsciiEncoding | undefined {
    return Object.hasOwn(isciiAliases, name) ? this.getCodePage(isciiAliases[name]) : undefined;
  }
  static getCodePage(codePage: number): IsciiEncoding {
    if (!Object.hasOwn(isciiFallbacks, codePage)) throw new RangeError(`Unsupported ISCII code page: ${codePage}`);
    let encoding = this.instances.get(codePage);
    if (!encoding) { encoding = new IsciiEncoding(codePage); this.instances.set(codePage, encoding); }
    return encoding;
  }
  getBytes(value: string): Buffer {
    const bytes: number[] = []; let currentCodePage = this.defaultCodePage, lastVirama = false;
    for (let i = 0; i < value.length; i++) {
      const ch = value.charCodeAt(i);
      if (ch < 0xa0) { bytes.push(ch); lastVirama = false; continue; }
      if (ch < 0x901 || ch > 0xd6f) {
        if (lastVirama && (ch === 0x200c || ch === 0x200d)) { bytes.push(ch === 0x200c ? 0xe8 : 0xe9); lastVirama = false; continue; }
        bytes.push(...this.encoderFallback); lastVirama = false; continue;
      }
      const info = unicodeToIndicChar[ch - 0x901];
      if (info === 0) { bytes.push(...this.encoderFallback); lastVirama = false; continue; }
      const byteIndic = info & 255, script = info >>> 8 & 15, twoBytes = info & 0xf000;
      if (script !== currentCodePage) { bytes.push(0xef, script | 0x40); currentCodePage = script; }
      bytes.push(byteIndic); lastVirama = byteIndic === 0xe8;
      if (twoBytes !== 0) bytes.push(secondIndicByte[twoBytes >>> 12]);
    }
    if (currentCodePage !== this.defaultCodePage) bytes.push(0xef, this.defaultCodePage | 0x40);
    return Buffer.from(bytes);
  }
  getString(value: Uint8Array): string {
    let currentCodePage = this.defaultCodePage, lastAtr = false, lastVirama = false, lastDevenagariStressAbbr = false;
    let lastCharForNextNukta = 0, lastCharForNoNextNukta = 0, result = '';
    for (const byte of value) {
      if (lastAtr) {
        lastAtr = false;
        if (byte >= 0x42 && byte <= 0x4b) { currentCodePage = byte & 15; continue; }
        if (byte === 0x40 || byte === 0x41) { currentCodePage = this.defaultCodePage; continue; }
        result += this.decoderFallback;
      } else if (lastVirama) {
        lastVirama = false;
        if (byte === 0xe8 || byte === 0xe9) { result += byte === 0xe8 ? '\u200c' : '\u200d'; continue; }
      } else if (lastDevenagariStressAbbr) {
        lastDevenagariStressAbbr = false;
        if (byte === 0xb8 || byte === 0xbf) { result += byte === 0xb8 ? '\u0952' : '\u0970'; continue; }
        result += this.decoderFallback;
      } else if (lastCharForNextNukta !== 0) {
        result += String.fromCharCode(byte === 0xe9 ? lastCharForNextNukta : lastCharForNoNextNukta);
        lastCharForNextNukta = lastCharForNoNextNukta = 0;
        if (byte === 0xe9) continue;
      }
      if (byte < 0xa0) { result += String.fromCharCode(byte); continue; }
      if (byte === 0xef) { lastAtr = true; continue; }
      const index = indicMappingIndex[currentCodePage] * 192 + byte - 0xa0;
      const ch = indicMapping[index], alternate = indicMapping[index + 96];
      if (alternate === 0 || byte === 0xe9) { result += ch === 0 ? this.decoderFallback : String.fromCharCode(ch); continue; }
      if (byte === 0xe8) { result += String.fromCharCode(ch); lastVirama = true; continue; }
      if ((alternate & 0xf000) === 0) { lastCharForNextNukta = alternate; lastCharForNoNextNukta = ch; continue; }
      lastDevenagariStressAbbr = true;
    }
    if (lastAtr || lastDevenagariStressAbbr) result += this.decoderFallback;
    else if (lastCharForNoNextNukta !== 0) result += String.fromCharCode(lastCharForNoNextNukta);
    return result;
  }
}
