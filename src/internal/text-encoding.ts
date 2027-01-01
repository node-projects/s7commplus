// Native counterparts of the built-in .NET encodings used by PLC string tags.
import { latin1BestFit } from './latin1-best-fit.js';
import { requireClrArgument } from './clr-reference.js';
import { Utf7Encoding } from './utf7-encoding.js';
import { DbcsEncoding } from './dbcs-encoding.js';
import { Gb18030Encoding } from './gb18030-encoding.js';
import { Iso2022Encoding } from './iso2022-encoding.js';
import { IsciiEncoding } from './iscii-encoding.js';
import { singleByteEncodingTables, singleByteEncodingAliases, unicodeEncodingAliases, type SingleByteEncodingTable } from './code-page-encoding-tables.js';

type Encoding = 'latin1' | 'ascii' | 'utf7' | 'utf8' | 'utf16le' | 'utf16be' | 'utf32le' | 'utf32be' | SingleByteEncodingTable | DbcsEncoding | Gb18030Encoding | Iso2022Encoding | IsciiEncoding;
const utf7Encoding = new Utf7Encoding();
function resolve(name: string | null): Encoding {
  name = requireClrArgument(name, 'name');
  switch (name.toLowerCase()) {
    case 'iso-8859-1': case 'latin1': return 'latin1';
    case 'us-ascii': case 'ascii': return 'ascii';
    case 'utf-8': return 'utf8';
    case 'utf-7': return 'utf7';
    case 'utf-16': case 'unicode': case 'utf-16le': return 'utf16le';
    case 'utf-16be': case 'unicodefffe': return 'utf16be';
    case 'utf-32': case 'utf-32le': return 'utf32le';
    case 'utf-32be': return 'utf32be';
    default: {
      const alias = name.toLowerCase();
      if (Object.hasOwn(unicodeEncodingAliases, alias)) return unicodeEncodingAliases[alias];
      if (Object.hasOwn(singleByteEncodingAliases, alias)) return singleByteEncodingTables[singleByteEncodingAliases[alias]];
      const dbcs = DbcsEncoding.getEncoding(alias);
      if (dbcs) return dbcs;
      const gb18030 = Gb18030Encoding.getEncoding(alias);
      if (gb18030) return gb18030;
      const iso2022 = Iso2022Encoding.getEncoding(alias);
      if (iso2022) return iso2022;
      const iscii = IsciiEncoding.getEncoding(alias);
      if (iscii) return iscii;
      throw Object.assign(new RangeError(`'${name}' is not a supported encoding name. For information on defining a custom encoding, see the documentation for the Encoding.RegisterProvider method. (Parameter 'name')`), { name: 'ArgumentException', paramName: 'name' });
    }
  }
}
/** Encoding.GetByteCount(string) uses a different null argument name from GetBytes for ASCII and UTF-8. */
export function encodedByteCount(value: string | null, name: string | null): number {
  const encoding = resolve(name);
  value = requireClrArgument(value, encoding === 'ascii' || encoding === 'utf8' ? 'chars' : 's');
  if (encoding === 'ascii' || encoding === 'latin1') return value.length;
  if (encoding === 'utf8') return Buffer.byteLength(value, 'utf8');
  if (encoding === 'utf16le' || encoding === 'utf16be') return value.length * 2;
  return encodeResolved(value, encoding).length;
}
export function encodeText(value: string | null, name: string | null): Buffer {
  const encoding = resolve(name);
  return encodeResolved(requireClrArgument(value, 's'), encoding);
}
function encodeResolved(value: string, encoding: Encoding): Buffer {
  if (encoding === 'utf7') return utf7Encoding.getBytes(value);
  if (encoding instanceof DbcsEncoding) return encoding.getBytes(value);
  if (encoding instanceof Gb18030Encoding) return encoding.getBytes(value);
  if (encoding instanceof Iso2022Encoding) return encoding.getBytes(value);
  if (encoding instanceof IsciiEncoding) return encoding.getBytes(value);
  if (encoding === 'latin1' || encoding === 'ascii' || typeof encoding === 'object') {
    const result = Buffer.alloc(value.length);
    for (let i = 0; i < value.length; i++) {
      const unit = value.charCodeAt(i);
      result[i] = typeof encoding === 'object' ? encoding.encode[unit] ?? encoding.fallback
        : encoding === 'ascii' ? unit <= 127 ? unit : 63 : unit <= 255 ? unit : latin1BestFit[unit] ?? 63;
    }
    return result;
  }
  if (encoding === 'utf8') return Buffer.from(value, 'utf8');
  if (encoding === 'utf32le' || encoding === 'utf32be') {
    const scalars = Array.from(value, character => {
      const scalar = character.codePointAt(0)!;
      return scalar >= 0xd800 && scalar <= 0xdfff ? 0xfffd : scalar;
    });
    const result = Buffer.alloc(scalars.length * 4);
    for (let i = 0; i < scalars.length; i++) {
      if (encoding === 'utf32be') result.writeUInt32BE(scalars[i], i * 4);
      else result.writeUInt32LE(scalars[i], i * 4);
    }
    return result;
  }
  // Encoding.Unicode replaces unmatched UTF-16 surrogates rather than emitting them.
  let normalized = '';
  for (const character of value) {
    const unit = character.charCodeAt(0);
    normalized += character.length === 1 && unit >= 0xd800 && unit <= 0xdfff ? '\ufffd' : character;
  }
  const result = Buffer.from(normalized, 'utf16le');
  if (encoding === 'utf16be') result.swap16();
  return result;
}
export function decodeText(bytes: Uint8Array, name: string | null): string {
  const encoding = resolve(name);
  if (encoding === 'utf7') return utf7Encoding.getString(bytes);
  if (encoding instanceof DbcsEncoding) return encoding.getString(bytes);
  if (encoding instanceof Gb18030Encoding) return encoding.getString(bytes);
  if (encoding instanceof Iso2022Encoding) return encoding.getString(bytes);
  if (encoding instanceof IsciiEncoding) return encoding.getString(bytes);
  if (encoding === 'latin1') return Buffer.from(bytes).toString('latin1');
  if (encoding === 'ascii') return Array.from(bytes, byte => String.fromCharCode(byte <= 127 ? byte : 63)).join('');
  if (typeof encoding === 'object') return Array.from(bytes, byte => String.fromCharCode(encoding.decode[byte])).join('');
  if (encoding === 'utf32le' || encoding === 'utf32be') {
    const data = Buffer.from(bytes); let result = '';
    for (let offset = 0; offset < data.length; offset += 4) {
      if (offset + 4 > data.length) { result += '\ufffd'; break; }
      const scalar = encoding === 'utf32be' ? data.readUInt32BE(offset) : data.readUInt32LE(offset);
      result += scalar > 0x10ffff || scalar >= 0xd800 && scalar <= 0xdfff ? '\ufffd' : String.fromCodePoint(scalar);
    }
    return result;
  }
  return new TextDecoder(encoding === 'utf8' ? 'utf-8' : encoding === 'utf16le' ? 'utf-16le' : 'utf-16be', { ignoreBOM: true }).decode(bytes);
}

/** Preserve Encoding.GetEncoding(name).GetString(bytes, index, count) ordering. */
export function decodeTextRange(bytes: Uint8Array | readonly number[] | null, index: number, count: number, name: string | null): string {
  resolve(name);
  const values = requireClrArgument(bytes, 'bytes');
  if (index < 0 || count < 0) throw Object.assign(new RangeError("Non-negative number required. (Parameter '" + (index < 0 ? 'index' : 'count') + "')"), { name: 'ArgumentOutOfRangeException', paramName: index < 0 ? 'index' : 'count' });
  if (index > values.length - count) throw Object.assign(new RangeError("Index and count must refer to a location within the buffer. (Parameter 'bytes')"), { name: 'ArgumentOutOfRangeException', paramName: 'bytes' });
  return decodeText(Buffer.from(values.slice(index, index + count)), name);
}
