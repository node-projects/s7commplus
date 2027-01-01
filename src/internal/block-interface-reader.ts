// Port of Internal/S7CommPlusBlockInterfaceReader.cs. LGPL-3.0-or-later.
import { S7CommPlusArrayDimension as Dimension } from '../browse-options.js';
import { S7CommPlusBrowseNode as BrowseNode } from '../browse-node.js';
import type { VarInfo } from '../client-api/browser.js';
import type { PlcTag } from '../client-api/plc-tag.js';
import { Softdatatype as S } from '../constants.js';
import { S7CommPlusSymbolPath as Path } from './symbol-path.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey, tryParseInvariantInt32 as int32 } from './string-compatibility.js';
import type { XmlElement } from './xml-tree.js';

type DimensionCache = Map<string, Dimension[]>;
type ResolveTag = (path: string, signal?: AbortSignal) => Promise<PlcTag | null>;
type Fallback = (signal?: AbortSignal) => Promise<readonly BrowseNode[] | null>;
class PartContext {
  constructor(readonly part: XmlElement, readonly subParts: XmlElement[], readonly isStructure: boolean) {}
}
class TypeResolution {
  constructor(readonly softdatatype: number, readonly isComplex: boolean) {}
}
class ArrayInfo {
  elementTypeText = '';
  hasWildcardDimensions = false;
  dimensions: Dimension[] = [];
}
class MemberTypeInfo {
  lid = 0;
  isArray = false;
  array: ArrayInfo | null = null;
  isComplex = false;
  softdatatype = 0;
  nativeName = '';
  elementTypeName = '';
  stringLength: number | null = null;
  targetContext: PartContext | null = null;
  get elementHasChildren(): boolean { return this.isComplex && ordinalIgnoreCaseKey(this.elementTypeName) !== 'DTL'; }
}

const struct = S.S7COMMP_SOFTDATATYPE_STRUCT;
const structTypes = new Set<number>([
  struct, S.S7COMMP_SOFTDATATYPE_MULTIFB, S.S7COMMP_SOFTDATATYPE_BLOCKFB, S.S7COMMP_SOFTDATATYPE_BLOCKFC,
  S.S7COMMP_SOFTDATATYPE_BLOCKSDB, S.S7COMMP_SOFTDATATYPE_MULTISFB, S.S7COMMP_SOFTDATATYPE_IECTIMER,
  S.S7COMMP_SOFTDATATYPE_IECCOUNTER, S.S7COMMP_SOFTDATATYPE_IECSCOUNTER, S.S7COMMP_SOFTDATATYPE_IECDCOUNTER,
  S.S7COMMP_SOFTDATATYPE_IECLCOUNTER, S.S7COMMP_SOFTDATATYPE_BLOCKSFB, S.S7COMMP_SOFTDATATYPE_BLOCKSFC,
  S.S7COMMP_SOFTDATATYPE_BLOCKCB, S.S7COMMP_SOFTDATATYPE_BLOCKSCB, S.S7COMMP_SOFTDATATYPE_BLOCKOB,
  S.S7COMMP_SOFTDATATYPE_BLOCKUDT, S.S7COMMP_SOFTDATATYPE_DTL, S.S7COMMP_SOFTDATATYPE_IECLTIMER
]);
const nativeTypes = new Map<string, number>();
for (const [id, name] of S.types) nativeTypes.set(ordinalIgnoreCaseKey(name), id);
nativeTypes.set('DATE_AND_TIME', S.S7COMMP_SOFTDATATYPE_DATEANDTIME);
nativeTypes.set('TIME_OF_DAY', S.S7COMMP_SOFTDATATYPE_TIMEOFDAY);
nativeTypes.set('LTOD', S.S7COMMP_SOFTDATATYPE_LTOD);
nativeTypes.set('LDT', S.S7COMMP_SOFTDATATYPE_LDT);
nativeTypes.set('IEC_LTIMER', S.S7COMMP_SOFTDATATYPE_IECLTIMER);
nativeTypes.set('IEC_SCOUNTER', S.S7COMMP_SOFTDATATYPE_IECSCOUNTER);

function invalid(message: string): never {
  throw Object.assign(new Error(message), { name: 'InvalidOperationException' });
}
function hex(value: number): string { return (value >>> 0).toString(16).toUpperCase(); }
function attr(element: XmlElement, name: string): string | undefined {
  return element.allAttributes.find(attribute => attribute.local === name)?.value;
}
function children(parent: XmlElement | undefined, name: string): XmlElement[] {
  return parent?.children.filter(child => child.local === name) ?? [];
}
function child(parent: XmlElement, name: string): XmlElement | undefined {
  return parent.children.find(element => element.local === name);
}
function sourceContext(part: XmlElement): PartContext {
  return new PartContext(part, children(child(part, 'SubParts'), 'Part'), false);
}
function getTargetContext(parent: PartContext, member: XmlElement): PartContext | null {
  const index = int32(attr(member, 'SubPartIndex'));
  const part = index === null ? undefined : parent.subParts[index];
  if (!part) return null;
  const kind = ordinalIgnoreCaseKey(attr(part, 'Kind') ?? '');
  if (kind.endsWith('SOURCE')) return sourceContext(part);
  // Inline structures reference the enclosing source's subparts by index.
  if (kind === 'STRUCTURE') return new PartContext(part, parent.subParts, true);
  return null;
}
function* memberContainers(payload: XmlElement | undefined): Generator<XmlElement> {
  for (const container of children(payload, 'Member')) {
    const nested = children(container, 'Member');
    for (const member of nested.length ? nested : [container]) if (attr(member, 'RID') !== undefined) yield member;
  }
}
function* directMembers(context: PartContext): Generator<XmlElement> {
  const payload = child(context.part, 'Payload');
  if (context.isStructure) yield* memberContainers(payload);
  for (const root of children(payload, 'Root')) {
    for (const member of children(root, 'Member')) if (attr(member, 'RID') !== undefined) yield member;
  }
  if (context.isStructure) return;
  for (const member of children(payload, 'Member')) if (attr(member, 'RID') !== undefined) yield member;
  for (const section of context.subParts) {
    if (ordinalIgnoreCaseKey(attr(section, 'Kind') ?? '').endsWith('SECTION')) yield* memberContainers(child(section, 'Payload'));
  }
}

function parseRid(text: string | undefined): number {
  const value = text?.trim().replace(/^0x/i, '').replaceAll('_', '').trim();
  if (!value || !/^[0-9a-f]+$/i.test(value)) return 0;
  const rid = parseInt(value, 16);
  return rid <= 0xffffffff ? rid : 0;
}
function resolveTypeName(type: string, rid: number, namedValue: boolean): TypeResolution {
  const name = type.split('[', 1)[0].trim();
  const id = nativeTypes.get(ordinalIgnoreCaseKey(name));
  if (id !== undefined) return structTypes.has(id) ? new TypeResolution(struct, true) : new TypeResolution(id, false);
  // Unknown unqualified system types may have a primitive RID. Named values,
  // quoted user types and qualified aliases use the transport type in the RID.
  if (name && !namedValue && !name.startsWith('"') && !name.startsWith('_.')) return new TypeResolution(struct, true);
  if (rid >>> 16 !== 0x0200 && rid >>> 16 !== 0x0201) return new TypeResolution(struct, true);
  return structTypes.has(rid & 255) ? new TypeResolution(struct, true) : new TypeResolution(rid & 255, false);
}
function parseStringLength(text: string): number | null {
  const match = /^W?String\s*\[\s*(-?\d+)\s*(?:\.\.\s*(-?\d+)\s*)?\]$/i.exec(text);
  if (!match) return null;
  const first = int32(match[1]), last = int32(match[2]);
  if (first === null || (match[2] && last === null)) return null;
  const length = last === null ? first : (last - first + 1) | 0;
  return length > 0 && (last === null || last >= first) ? length : null;
}
function parseDimensions(text: string): Dimension[] {
  const dimensions: Dimension[] = [];
  for (const dimension of text.split(',')) {
    const match = /^(-?\d+)\s*\.\.\s*(-?\d+)$/.exec(dimension.trim());
    const lower = int32(match?.[1]), upper = int32(match?.[2]);
    // A single symbolic bound requires a PLC lookup for the complete shape.
    if (lower === null || upper === null || upper < lower) return [];
    dimensions.push(new Dimension(lower, (upper - lower + 1) >>> 0));
  }
  return dimensions;
}
function getMemberTypeInfo(context: PartContext, member: XmlElement): MemberTypeInfo {
  const type = attr(member, 'Type')?.trim() ?? '', rid = parseRid(attr(member, 'RID'));
  const declaredArray = /^Array\[/i.test(type);
  const array = declaredArray ? /^Array\[(.*?)\]\s+of\s+(.+)$/i.exec(type) : null;
  const implicitArray = !declaredArray && rid >>> 16 === 0x0201;
  const isArray = declaredArray || implicitArray;
  const element = implicitArray ? '' : array?.[2].trim() || type;
  let { softdatatype, isComplex } = resolveTypeName(element, rid, attr(member, 'NVT') === '1');
  const raw = rid >>> 16 === 0x0200 ? rid & 255 : 0;
  const id = raw || softdatatype;
  const nativeName = (!implicitArray && type) || S.types.get(id) || (rid ? '0x' + hex(rid).padStart(8, '0') : String(id));
  let targetContext = !isArray || isComplex ? getTargetContext(context, member) : null;
  if (targetContext && !isComplex) {
    if (directMembers(targetContext).next().done) targetContext = null;
    else { softdatatype = struct; isComplex = true; }
  }
  return Object.assign(new MemberTypeInfo(), {
    lid: int32(attr(member, 'LID')) ?? 0, isArray, isComplex, softdatatype, nativeName, targetContext,
    array: isArray ? Object.assign(new ArrayInfo(), {
      elementTypeText: element, hasWildcardDimensions: array?.[1].includes('*') ?? false,
      dimensions: array ? parseDimensions(array[1]) : []
    }) : null,
    elementTypeName: element || nativeName,
    stringLength: softdatatype === S.S7COMMP_SOFTDATATYPE_STRING || softdatatype === S.S7COMMP_SOFTDATATYPE_WSTRING
      ? parseStringLength(element) : null
  });
}
async function resolveArrayDimensions(info: MemberTypeInfo, path: string, cache: DimensionCache | null,
  resolveTag: ResolveTag | null, signal?: AbortSignal): Promise<Dimension[]> {
  const cached = cache?.get(path);
  if (cached) return cached;
  const dims = info.array?.dimensions ?? [];
  if (!dims.length && resolveTag) {
    const tag = await resolveTag(path, signal);
    for (const { lowerBound, elementCount } of tag?.arrayDimensions ?? []) {
      if (elementCount > 0 && elementCount <= 0x7fffffff) dims.push(new Dimension(lowerBound, elementCount));
    }
  }
  if (dims.length) cache?.set(path, dims);
  return dims;
}
function* enumerateArrayIndices(dimensions: Dimension[]): Generator<number[]> {
  if (!dimensions.length) return;
  const counters = dimensions.map(() => 0);
  while (true) {
    yield dimensions.map((dim, i) => (dim.lowerBound + counters[i]) | 0);
    let pos = dimensions.length - 1;
    while (pos >= 0 && ++counters[pos] >= (dimensions[pos].elementCount | 0)) counters[pos--] = 0;
    if (pos < 0) return;
  }
}

/** Walk only the requested path. Nodes representing an array element never
 * synthesize an access sequence because indexing depends on the PLC layout. */
export class S7CommPlusBlockInterfaceReader {
  static async browseInDbAsync(root: XmlElement, dbName: string, dbRelationId: number, segments: readonly string[],
    cache: DimensionCache | null, resolveTag: ResolveTag | null, signal?: AbortSignal, fallback?: Fallback | null): Promise<BrowseNode[]> {
    let primary = child(root, 'Part');
    if (primary && ordinalIgnoreCaseKey(attr(primary, 'Kind') ?? '') === 'VALUES') primary = sourceContext(primary).subParts[0];
    if (!primary) return [];
    let context = sourceContext(primary), displayPath = Path.quoteIfContainsDot(dbName);
    let accessBase: string | null = hex(dbRelationId);
    for (let i = 1; i < segments.length; i++) {
      const raw = Path.unquote(segments[i]), bracket = raw.indexOf('[');
      const name = bracket < 0 ? raw : raw.slice(0, bracket);
      let member: XmlElement | undefined;
      for (const candidate of directMembers(context)) {
        if (attr(candidate, 'Name') === name) { member = candidate; break; }
      }
      if (!member) invalid("Member '" + name + "' not found in '" + segments.slice(0, i).join('.') + "'.");
      const info = getMemberTypeInfo(context, member);
      if (info.array?.hasWildcardDimensions) invalid("'" + raw + "' has a variable-length array declaration and cannot be browsed.");
      displayPath += '.' + Path.quoteIfContainsDot(name);
      if (bracket >= 0 && !info.isArray) invalid("'" + raw + "' is not an array.");
      if (bracket < 0 && i === segments.length - 1 && info.isArray) {
        const dims = await resolveArrayDimensions(info, displayPath, cache, resolveTag, signal);
        return this.buildArrayElementNodes(name, displayPath, info, dims);
      }
      if (!info.targetContext) {
        const resolved = await fallback?.(signal);
        if (resolved) return [...resolved];
        if (info.isComplex) return [];
        invalid("'" + raw + (bracket >= 0 ? "' is not a struct array." : "' is not a struct/DB and has no children."));
      }
      if (bracket >= 0) {
        displayPath += raw.slice(bracket);
        accessBase = null;
      } else if (accessBase !== null) accessBase += '.' + hex(info.lid);
      context = info.targetContext;
    }
    return this.buildStructMemberNodesAsync(context, displayPath, accessBase, cache, resolveTag, signal);
  }

  private static buildArrayElementNodes(name: string, path: string, info: MemberTypeInfo, dimensions: Dimension[]): BrowseNode[] {
    const nodes: BrowseNode[] = [];
    for (const indices of enumerateArrayIndices(dimensions)) {
      const suffix = '[' + indices.join(',') + ']';
      nodes.push(new BrowseNode({
        name: name + suffix, symbolPath: path + suffix, softdatatype: info.softdatatype, nativeTypeName: info.elementTypeName,
        isStructure: info.isComplex, stringLength: info.stringLength, hasChildren: info.elementHasChildren
      }));
    }
    return nodes;
  }

  private static async buildStructMemberNodesAsync(context: PartContext, prefix: string, accessBase: string | null,
    cache: DimensionCache | null, resolveTag: ResolveTag | null, signal?: AbortSignal): Promise<BrowseNode[]> {
    const nodes: BrowseNode[] = [];
    for (const member of directMembers(context)) {
      const name = attr(member, 'Name');
      if (!name) continue;
      const info = getMemberTypeInfo(context, member);
      if (info.array?.hasWildcardDimensions) continue;
      const symbolPath = prefix + '.' + Path.quoteIfContainsDot(name);
      const dims = info.isArray ? await resolveArrayDimensions(info, symbolPath, cache, resolveTag, signal) : [];
      const isStructure = info.isComplex;
      const hasChildren = info.isArray || !!info.targetContext || (isStructure && ordinalIgnoreCaseKey(info.nativeName) !== 'DTL');
      nodes.push(new BrowseNode({
        name, symbolPath, softdatatype: info.softdatatype, isStructure, hasChildren,
        nativeTypeName: info.nativeName, isArray: info.isArray, stringLength: info.stringLength,
        arrayDimension: dims.length === 1 ? dims[0].elementCount | 0 : null,
        accessSequence: !hasChildren && accessBase !== null ? accessBase + '.' + hex(info.lid) : null
      }));
    }
    return nodes;
  }

  /** System types without XML subparts are expanded from the flat catalog. */
  static buildVarInfoChildNodes(symbolPath: string, browseResult: readonly VarInfo[] | null): BrowseNode[] {
    if (!browseResult?.length || isNullOrWhiteSpace(symbolPath)) return [];
    const prefix = Path.normalize(symbolPath) + '.';
    const groups = new Map<string, { exact?: VarInfo; nested: boolean }>();
    for (const info of browseResult) {
      if (!info.name?.startsWith(prefix)) continue;
      const rest = info.name.slice(prefix.length), name = rest.split(/[.\[]/, 1)[0];
      if (!name) continue;
      let group = groups.get(name);
      if (!group) groups.set(name, group = { nested: false });
      if (name === rest) group.exact = info;
      else group.nested = true;
    }
    const nodes: BrowseNode[] = [];
    for (const [name, { exact, nested }] of groups) {
      const softdatatype = exact?.softdatatype ?? struct;
      const dimensions = exact?.arrayDimensions ?? [];
      const isArray = dimensions.length > 0 || (exact?.arrayElementCount ?? 0) > 0;
      const count = dimensions.length === 1 ? dimensions[0].elementCount : dimensions.length ? 0 : exact?.arrayElementCount ?? 0;
      nodes.push(new BrowseNode({
        name, symbolPath: symbolPath.replace(/\.+$/, '') + '.' + Path.quoteIfContainsDot(name),
        softdatatype, isStructure: structTypes.has(softdatatype), nativeTypeName: S.types.get(softdatatype) ?? String(softdatatype),
        isArray, hasChildren: nested || isArray || !exact, accessSequence: exact?.accessSequence ?? null,
        stringLength: exact && exact.maxStringLength > 0 ? exact.maxStringLength : null,
        arrayDimension: count > 0 && count <= 0x7fffffff ? count : null
      }));
    }
    return nodes;
  }
}
