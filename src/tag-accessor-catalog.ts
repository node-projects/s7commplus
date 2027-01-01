// Port of S7CommPlusTagAccessorCatalog.cs. LGPL-3.0-or-later.
import { Reader, Writer } from './binary.js';
import { ItemAddress } from './address.js';
import { S7CommPlusArrayDimension } from './browse-options.js';
import { PlcTags } from './client-api/plc-tags.js';
import type { PlcTag } from './client-api/plc-tag.js';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
import { requireClrArgument } from './internal/clr-reference.js';
import { ClrDictionaryMap, addClrDictionaryEntry } from './internal/clr-dictionary-map.js';
export type TagAccessorCatalogReader = Reader & { readonly canRead?: boolean };
export type TagAccessorCatalogWriter = Writer & { readonly canWrite?: boolean };
const magic = Buffer.from('S7PACT01', 'ascii');
const currentFormatVersion = 5;
const emptyMissingSymbols: string[] = [];
Object.defineProperty(emptyMissingSymbols, 'length', { writable: false });
Object.seal(emptyMissingSymbols);
function invalidData(message: string, cause?: unknown): never {
  throw Object.assign(new Error(message, cause === undefined ? undefined : { cause }), { name: 'InvalidDataException' });
}
function argument(message: string, parameter: string): never {
  throw Object.assign(new TypeError(`${message} (Parameter '${parameter}')`), { name: 'ArgumentException', paramName: parameter });
}
// BinaryReader consumes the available prefix before reporting an incomplete field.
function readBytes(reader: Reader, length: number): Buffer {
  const bytes = reader.bytes(Math.min(length, reader.remaining));
  if (bytes.length !== length) throw Object.assign(new Error('Unable to read beyond the end of the stream.'), { name: 'EndOfStreamException' });
  return bytes;
}
const readUInt = (reader: Reader): number => readBytes(reader, 4).readUInt32LE();
const writeUInt = (writer: Writer, value: number) => { const bytes = Buffer.alloc(4); bytes.writeUInt32LE(value); writer.bytes(bytes); };
const writeString = (writer: Writer, value: string | null) => { const bytes = Buffer.from(requireClrArgument(value, 's'), 'utf8'); writeUInt(writer, bytes.length); writer.bytes(bytes); };
const readBoundedCount = (reader: Reader, maximum: number, field: string): number => {
  const value = readBytes(reader, 4).readInt32LE(); if (value < 0 || value > maximum) invalidData(`The ${field} count ${value} is outside the supported range.`); return value;
};
function readString(reader: Reader, field: string): string {
  const count = readBoundedCount(reader, 4 * 1024 * 1024, field + ' byte');
  const bytes = reader.bytes(Math.min(count, reader.remaining));
  if (bytes.length !== count) throw Object.assign(new Error('Attempted to read past the end of the stream.'), { name: 'EndOfStreamException' });
  // UTF8Encoding(false, true) reports the valid prefix of the first invalid
  // scalar, excluding an offending continuation or scalar-range byte.
  for (let index = 0; index < bytes.length;) {
    const lead = bytes[index];
    if (lead < 0x80) { index++; continue; }
    const length = lead >= 0xc2 && lead <= 0xdf ? 2 : lead >= 0xe0 && lead <= 0xef ? 3 : lead >= 0xf0 && lead <= 0xf4 ? 4 : 0;
    let consumed = 1;
    while (consumed < length && index + consumed < bytes.length) {
      const next = bytes[index + consumed];
      if (next < 0x80 || next > 0xbf || consumed === 1 &&
        (lead === 0xe0 && next < 0xa0 || lead === 0xed && next >= 0xa0 || lead === 0xf0 && next < 0x90 || lead === 0xf4 && next >= 0x90)) break;
      consumed++;
    }
    if (length === 0 || consumed < length) {
      const unknown = Buffer.from(bytes.subarray(index, index + consumed));
      const display = [...unknown].map(byte => `[${byte.toString(16).toUpperCase().padStart(2, '0')}]`).join('');
      throw Object.assign(new TypeError(`Unable to translate bytes ${display} at index ${index} from specified code page to Unicode.`),
        { name: 'DecoderFallbackException', bytesUnknown: unknown, index });
    }
    index += length;
  }
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}
function requireSymbol(symbol: string | null): asserts symbol is string {
  if (isNullOrWhiteSpace(symbol)) argument('Symbol collection cannot contain null, empty, or whitespace-only entries.', 'symbols');
}
class AddressDescriptor {
  constructor(private readonly symbolCrc: number, private readonly accessArea: number, private readonly accessSubArea: number, private readonly localIds: readonly number[]) {}
  static fromAddress(address: ItemAddress | null): AddressDescriptor {
    address = requireClrArgument(address, 'address');
    return new AddressDescriptor(address.symbolCrc, address.accessArea, address.accessSubArea, address.copyLocalIds());
  }
  createAddress(): ItemAddress { return new ItemAddress(this.accessArea, this.accessSubArea, [...this.localIds], this.symbolCrc); }
  writeTo(writer: Writer): void { for (const value of [this.symbolCrc, this.accessArea, this.accessSubArea, this.localIds.length, ...this.localIds]) writeUInt(writer, value); }
  static readFrom(reader: Reader): AddressDescriptor {
    const crc = readUInt(reader), area = readUInt(reader), subArea = readUInt(reader), count = readBoundedCount(reader, 4096, 'address field');
    const ids: number[] = []; for (let i = 0; i < count; i++) ids.push(readUInt(reader));
    return new AddressDescriptor(crc, area, subArea, ids);
  }
}
class TagDescriptor {
  constructor(private readonly name: string, private readonly datatype: number, private readonly address: AddressDescriptor,
    private readonly aggregateElements: readonly TagDescriptor[], private readonly maxStringLength: number,
    private readonly dimensions: readonly number[], private readonly arrayDimensions: readonly S7CommPlusArrayDimension[]) {}
  static fromTag(tag: PlcTag | null): TagDescriptor {
    tag = requireClrArgument(tag, 'tag');
    return new TagDescriptor(tag.name, tag.datatype, AddressDescriptor.fromAddress(tag.address),
      requireClrArgument(tag.aggregateElements, 'source').map(element => this.fromTag(element)),
      tag.getMaxStringLength(), [...tag.aggregateDimensions], [...tag.arrayDimensions]);
  }
  createTag(nameOverride?: string): PlcTag {
    const tag = PlcTags.tagFactory(nameOverride ?? this.name, this.address.createAddress(), this.datatype, this.aggregateElements.length > 0, this.maxStringLength);
    if (!tag) invalidData(`The cached datatype ${this.datatype} for symbol '${this.name}' is not supported by this driver version.`);
    if (this.aggregateElements.length) tag.setAggregateElements(this.aggregateElements.map(element => element.createTag()), this.dimensions);
    tag.setArrayDimensions(this.arrayDimensions);
    return tag;
  }
  writeTo(writer: Writer, includeName = true): void {
    if (includeName) writeString(writer, this.name);
    writeUInt(writer, this.datatype); this.address.writeTo(writer); writeUInt(writer, this.aggregateElements.length);
    for (const element of this.aggregateElements) element.writeTo(writer);
    writeUInt(writer, this.maxStringLength >>> 0);
    writeUInt(writer, this.dimensions.length);
    for (const length of this.dimensions) writeUInt(writer, length);
    writeUInt(writer, this.arrayDimensions.length);
    for (const dimension of this.arrayDimensions) {
      writeUInt(writer, dimension.lowerBound >>> 0);
      writeUInt(writer, dimension.elementCount);
    }
  }
  static readFrom(reader: Reader, depth: number, version: number, nameOverride?: string): TagDescriptor {
    if (depth > 32) invalidData('The cached aggregate tag nesting exceeds the supported depth.');
    const name = nameOverride ?? readString(reader, 'tag name');
    if (isNullOrWhiteSpace(name)) invalidData('A cached tag descriptor has no name.');
    const datatype = readUInt(reader), address = AddressDescriptor.readFrom(reader), count = readBoundedCount(reader, 2000000, 'aggregate element');
    const elements: TagDescriptor[] = [];
    for (let i = 0; i < count; i++) elements.push(this.readFrom(reader, depth + 1, version));
    const maxStringLength = version >= 3 ? readBytes(reader, 4).readInt32LE() : 0;
    const dimensions: number[] = [], arrayDimensions: S7CommPlusArrayDimension[] = [];
    const rank = version >= 4 ? readBoundedCount(reader, 6, 'dimension') : 0;
    let total = 1;
    for (let i = 0; i < rank; i++) {
      const length = readUInt(reader);
      if (!length || length > 2000000) invalidData('Invalid aggregate dimension length.');
      total *= length;
      if (total > 2000000) invalidData('Aggregate shape is too large.');
      dimensions.push(length);
    }
    if (rank && (rank < 2 || total !== count)) invalidData('Aggregate shape does not match its elements.');
    const declarations = version >= 5 ? readBoundedCount(reader, 6, 'array declaration') : 0;
    for (let i = 0; i < declarations; i++) {
      const lower = readBytes(reader, 4).readInt32LE(), length = readUInt(reader);
      if (!length) invalidData('Invalid array declaration.');
      arrayDimensions.push(new S7CommPlusArrayDimension(lower, length));
    }
    return new TagDescriptor(name, datatype, address, elements, maxStringLength, dimensions, arrayDimensions);
  }
}
export class S7CommPlusTagAccessorCatalog {
  private entries = new ClrDictionaryMap<string, TagDescriptor | null>();
  private missing: string[] = [];
  readonly programStructureHash: string;
  constructor(programStructureHash: string | null, requestedSymbols: Iterable<string | null> | null, resolvedTags: ReadonlyMap<string, PlcTag | null> | null) {
    programStructureHash = requireClrArgument(programStructureHash, 'programStructureHash');
    if (isNullOrWhiteSpace(programStructureHash)) argument('A verified PLC program-structure hash is required.', 'programStructureHash');
    requestedSymbols = requireClrArgument(requestedSymbols, 'requestedSymbols');
    resolvedTags = requireClrArgument(resolvedTags, 'resolvedTags');
    this.programStructureHash = programStructureHash;
    Object.defineProperty(this, 'programStructureHash', { writable: false });
    for (const symbol of requestedSymbols) {
      const key = requireClrArgument(symbol, 'key');
      // Dictionary.Add evaluates its descriptor before rejecting a duplicate.
      const descriptor = resolvedTags.has(key) ? TagDescriptor.fromTag(resolvedTags.get(key)!) : null;
      addClrDictionaryEntry(this.entries, key, descriptor);
    }
    this.updateMissing();
  }
  private updateMissing(): void {
    const missing = [...this.entries].filter(([, value]) => value === null).map(([name]) => name);
    if (missing.length === 0) this.missing = emptyMissingSymbols;
    else {
      Object.defineProperty(missing, 'length', { writable: false });
      this.missing = Object.seal(missing);
    }
  }
  /** Native equivalent of the private constructor retaining decoded descriptors. */
  private static fromDescriptors(programStructureHash: string, entries: ClrDictionaryMap<string, TagDescriptor | null>): S7CommPlusTagAccessorCatalog {
    const catalog = Object.create(S7CommPlusTagAccessorCatalog.prototype) as S7CommPlusTagAccessorCatalog;
    Object.defineProperty(catalog, 'programStructureHash', { value: programStructureHash, enumerable: true });
    catalog.entries = entries;
    catalog.updateMissing();
    return catalog;
  }
  get requestedSymbolCount(): number { return this.entries.size; }
  get resolvedSymbolCount(): number { return this.entries.size - this.missing.length; }
  get missingSymbols(): readonly string[] { return this.missing; }
  coversSymbols(symbols: Iterable<string | null> | null): boolean {
    symbols = requireClrArgument(symbols, 'symbols');
    for (const symbol of symbols) { requireSymbol(symbol); if (!this.entries.has(symbol)) return false; } return true;
  }
  createTags(symbols: Iterable<string | null> | null): ReadonlyMap<string, PlcTag> { return this.createTagDictionary(symbols); }
  createTagDictionary(symbols: Iterable<string | null> | null): Map<string, PlcTag> {
    symbols = requireClrArgument(symbols, 'symbols');
    const result = new ClrDictionaryMap<string, PlcTag>();
    for (const symbol of symbols) {
      requireSymbol(symbol); if (result.has(symbol)) continue;
      if (!this.entries.has(symbol)) argument(`The accessor catalog does not cover symbol '${symbol}'.`, 'symbols');
      const descriptor = this.entries.get(symbol);
      if (descriptor) result.set(symbol, descriptor.createTag(symbol));
    }
    return result;
  }
  private static normalizeSymbols(symbols: Iterable<string | null> | null): readonly string[] {
    symbols = requireClrArgument(symbols, 'symbols');
    const result: string[] = [], seen = new Set<string>();
    for (const symbol of symbols) {
      requireSymbol(symbol); if (seen.has(symbol)) continue;
      seen.add(symbol); result.push(symbol);
    }
    return result;
  }
  /** Returns the C# binary format, or appends it to a caller-owned writer. */
  writeTo(destination?: TagAccessorCatalogWriter | null): Buffer {
    if (destination === null) requireClrArgument(destination, 'destination');
    if (destination?.canWrite === false) argument('The destination stream must be writable.', 'destination');
    const writer = destination ?? new Writer(); writer.bytes(magic); writeUInt(writer, currentFormatVersion); writeString(writer, this.programStructureHash); writeUInt(writer, this.entries.size);
    for (const [symbol, descriptor] of this.entries) { writeString(writer, symbol); writer.u8(descriptor ? 1 : 0); descriptor?.writeTo(writer, false); }
    return writer.build();
  }
  /** Reads from the supplied reader's current position without consuming trailing data. */
  static readFrom(source: TagAccessorCatalogReader | Uint8Array | null, expectedProgramStructureHash: string | null): S7CommPlusTagAccessorCatalog {
    source = requireClrArgument(source, 'source');
    expectedProgramStructureHash = requireClrArgument(expectedProgramStructureHash, 'expectedProgramStructureHash');
    if (isNullOrWhiteSpace(expectedProgramStructureHash)) argument('A verified PLC program-structure hash is required.', 'expectedProgramStructureHash');
    if ((source as TagAccessorCatalogReader).canRead === false) argument('The source stream must be readable.', 'source');
    const reader = source instanceof Reader ? source : new Reader(Buffer.from(source));
    try {
      if (!reader.bytes(Math.min(magic.length, reader.remaining)).equals(magic)) invalidData('The stream is not an S7CommPlus tag-accessor catalog.');
      const version = readBytes(reader, 4).readInt32LE();
      if (version < 1 || version > currentFormatVersion) invalidData(`Unsupported S7CommPlus tag-accessor catalog version ${version}.`);
      const hash = readString(reader, 'program structure hash');
      if (isNullOrWhiteSpace(hash)) invalidData('The tag-accessor catalog has no verified PLC program-structure hash.');
      if (hash !== expectedProgramStructureHash) invalidData('The tag-accessor catalog does not match the current PLC program structure.');
      const count = readBoundedCount(reader, 2000000, 'catalog entry'), entries = new ClrDictionaryMap<string, TagDescriptor | null>();
      for (let i = 0; i < count; i++) {
        const symbol = readString(reader, 'symbol name');
        if (isNullOrWhiteSpace(symbol) || entries.has(symbol)) invalidData('The tag-accessor catalog contains an invalid or duplicate symbol name.');
        addClrDictionaryEntry(entries, symbol, readBytes(reader, 1)[0] !== 0 ? TagDescriptor.readFrom(reader, 0, version, version >= 2 ? symbol : undefined) : null);
      }
      return this.fromDescriptors(hash, entries);
    } catch (error) {
      const name = (error as Error).name;
      if (name === 'InvalidDataException') throw error;
      if (['EndOfStreamException', 'IOException', 'ArgumentException', 'ArgumentNullException', 'ArgumentOutOfRangeException', 'DecoderFallbackException', 'OverflowException'].includes(name))
        invalidData('The S7CommPlus tag-accessor catalog is malformed.', error);
      throw error;
    }
  }
}
