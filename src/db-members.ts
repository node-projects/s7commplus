// Port of S7CommPlusClient.DbMembers.cs. LGPL-3.0-or-later.
import { ItemAddress } from './address.js';
import { Ids, Softdatatype as S } from './constants.js';
import type { PObject } from './core/p-object.js';
import type { PVartypeListElement } from './core/p-vartype-list.js';
import {
  type IOffsetInfoTypeRelation, offsetInfoTypeRelationInterface, OffsetInfoType,
  POffsetInfoTypeFbArray, POffsetInfoTypeFbSfb, POffsetInfoTypeStruct1Dim, POffsetInfoTypeStructMDim
} from './core/p-offset-info-type.js';
import { ValueRID } from './core/primitive-values.js';
import { bindClrInterface } from './internal/clr-interface.js';
import { requireClrArgument } from './internal/clr-reference.js';
import { S7CommPlusProtocolSymbols } from './internal/protocol-symbols.js';
import type { S7CommPlusProtocolSession } from './internal/s7commplus-protocol-session.js';
import { isNullOrWhiteSpace, ordinalIgnoreCaseKey, tryParseInvariantInt32 } from './internal/string-compatibility.js';

/** Physical bit offset relative to classic storage or the optimized retain/volatile section. */
export class S7CommPlusDbMember {
  constructor(readonly dbNumber: number, readonly dbRelationId: number, readonly typeInfoRelationId: number,
    readonly softdatatype: number, readonly dataType: string, readonly optimized: boolean, readonly retain: boolean,
    readonly bitOffset: number, readonly bitSize: number) {}
  deconstruct(): ConstructorParameters<typeof S7CommPlusDbMember> {
    return [this.dbNumber, this.dbRelationId, this.typeInfoRelationId, this.softdatatype,
      this.dataType, this.optimized, this.retain, this.bitOffset, this.bitSize];
  }
  clone() { return new S7CommPlusDbMember(...this.deconstruct()); }
  equals(other: unknown): boolean {
    if (!(other instanceof S7CommPlusDbMember)) return false;
    const fields = other.deconstruct();
    return this.deconstruct().every((value, i) => value === fields[i]);
  }
  getHashCode(): number {
    let hash = 0;
    for (const field of this.deconstruct()) {
      if (typeof field === 'string') {
        for (let i = 0; i < field.length; i++) hash = (Math.imul(hash, 31) + field.charCodeAt(i)) | 0;
      } else hash = (Math.imul(hash, -1521134295) + Number(field)) | 0;
    }
    return hash;
  }
}

export function prepareDbPaths(dbRelationId: number, paths: Iterable<string>): string[] {
  if (!Number.isInteger(dbRelationId) || dbRelationId <= 0x8a0e0000 || dbRelationId > 0x8a0effff)
    throw Object.assign(new RangeError("Invalid DB relation ID. (Parameter 'dbRelationId')"),
      { name: 'ArgumentOutOfRangeException', paramName: 'dbRelationId' });
  return [...new Set([...requireClrArgument(paths, 'paths')].filter(path => !isNullOrWhiteSpace(path)))];
}

type DbFields = ReadonlyMap<string, PVartypeListElement | null> | null;

export function indexDbFields(type: PObject | null): DbFields {
  const names = type?.varnameList?.names, fields = type?.vartypeList?.elements;
  if (!names || !fields || names.length !== fields.length) return null;
  const index = new Map<string, PVartypeListElement | null>();
  for (let i = 0; i < names.length; i++) {
    if (!names[i]) continue;
    const key = ordinalIgnoreCaseKey(names[i]);
    index.set(key, index.has(key) ? null : fields[i]);
  }
  return index;
}

/** One cache per serialized read, including misses. Published mode never probes system types. */
export async function resolveDbMembers(session: Pick<S7CommPlusProtocolSession, 'readValues' | 'getTypeInformation'>,
  db: number, requested: readonly string[], publishedOnly: boolean, throwIfError: (code: number) => void,
  signal?: AbortSignal): Promise<ReadonlyMap<string, S7CommPlusDbMember>> {
  if (typeof session.getTypeInformation !== 'function')
    throw Object.assign(new Error('ResolveDbMembers'), { name: 'NotSupportedException' });
  const result = new Map<string, S7CommPlusDbMember>();
  if (!requested.length) return result;

  // An instance DB's number can differ from its FB. Read the actual root type RID via LID 1.
  const read = await session.readValues([new ItemAddress(db, Ids.DB_ValueActual, [1])]);
  throwIfError(read.result);
  if (read.errors.length !== 1 || read.errors[0] !== 0n || read.values.length !== 1 ||
      !(read.values[0] instanceof ValueRID)) return result;
  const root = read.values[0].getValue();
  if (!root) return result;

  const types = new Map<number, DbFields>();
  async function fetchTypes(id: number) {
    const { result, objList } = await session.getTypeInformation(id);
    throwIfError(result);
    for (const obj of objList) if (!types.has(obj.relationId)) types.set(obj.relationId, indexDbFields(obj));
  }
  if (publishedOnly) await fetchTypes(Ids.ObjectOMSTypeInfoContainer);
  async function load(id: number): Promise<DbFields> {
    signal?.throwIfAborted();
    if (!types.has(id) && !publishedOnly) {
      await fetchTypes(id);
      if (!types.has(id)) types.set(id, null);
    }
    return types.get(id) ?? null;
  }
  for (const path of requested) {
    signal?.throwIfAborted();
    const member = await resolveDbMember(db, root, path, load);
    if (member) result.set(path, member);
  }
  return result;
}

const maxUInt = 0xffffffff;

function tryDbIndex(field: PVartypeListElement, text: string): number | null {
  const indices = text.split(',');
  const dimensions = S7CommPlusProtocolSymbols.getArrayDeclaration(field);
  if (dimensions.length !== indices.length) return null;
  let index = 0;
  for (let i = 0; i < indices.length; i++) {
    const value = tryParseInvariantInt32(indices[i]);
    if (value === null) return null;
    const normalized = value - dimensions[i].lowerBound;
    let count = dimensions[i].elementCount;
    if (normalized < 0 || normalized >= count) return null;
    // The innermost dimension of a multidimensional BOOL array has byte padding.
    if (i > 0 && i === indices.length - 1 &&
        (field.softdatatype === S.S7COMMP_SOFTDATATYPE_BOOL || field.softdatatype === S.S7COMMP_SOFTDATATYPE_BBOOL)) {
      if (count > maxUInt - 7) return null;
      count = Math.ceil(count / 8) * 8;
    }
    index = index * count + normalized;
    if (index > maxUInt) return null;
  }
  return index;
}

export async function resolveDbMember(db: number, root: number, path: string,
  load: (id: number) => Promise<DbFields>): Promise<S7CommPlusDbMember | null> {
  let typeId = root, pos = 0, bytes = 0, volatileBase = 0, retainBase = 0;
  let optimized = false, retain = false;
  while (pos < path.length) {
    const first = pos === 0;
    const quoted = path[pos] === '"';
    if (quoted) pos++;
    const start = pos;
    while (pos < path.length && path[pos] !== '"' && (quoted || !'.[]'.includes(path[pos]))) pos++;
    const name = path.slice(start, pos);
    if (!name || (quoted && path[pos++] !== '"')) return null;
    const field = (await load(typeId))?.get(ordinalIgnoreCaseKey(name));
    if (!field?.offsetInfoType) return null;
    const offset = field.offsetInfoType;
    if (first) optimized = field.getAttributeFlagOptimizedAccess();
    retain ||= field.getBitoffsetinfoFlagRetain();
    bytes += optimized ? offset.optimizedAddress : offset.nonoptimizedAddress;
    if (bytes > maxUInt) return null;
    let index = 0;
    if (offset.is1Dim() || offset.isMDim()) {
      if (path[pos++] !== '[') return null;
      const end = path.indexOf(']', pos);
      if (end < 0) return null;
      const parsed = tryDbIndex(field, path.slice(pos, end));
      if (parsed === null) return null;
      index = parsed;
      pos = end + 1;
    }

    if (offsetInfoTypeRelationInterface in offset) {
      if (path[pos++] !== '.' || pos === path.length) return null;
      typeId = bindClrInterface<IOffsetInfoTypeRelation>(offset, offsetInfoTypeRelationInterface).getRelationId();
      if (!typeId) return null;
      if (optimized && offset instanceof POffsetInfoTypeFbSfb) {
        volatileBase += offset.volatileSectionOffset;
        retainBase += offset.retainSectionOffset;
      } else if (optimized && offset instanceof POffsetInfoTypeFbArray) {
        volatileBase += offset.volatileSectionOffset + index * offset.volatileSectionSize;
        retainBase += offset.retainSectionOffset + index * offset.retainSectionSize;
      } else if (index !== 0) {
        const stride = offset instanceof POffsetInfoTypeStruct1Dim || offset instanceof POffsetInfoTypeStructMDim
          ? optimized ? offset.optimizedStructSize : offset.nonoptimizedStructSize
          : offset instanceof POffsetInfoTypeFbArray ? offset.classicSectionSize : 0;
        if (!stride) return null;
        bytes += index * stride;
      }
      if (bytes > maxUInt || volatileBase > maxUInt || retainBase > maxUInt) return null;
      continue;
    }

    if (pos !== path.length) return null;
    const type = field.softdatatype;
    const dataType = type === S.S7COMMP_SOFTDATATYPE_BOOL || type === S.S7COMMP_SOFTDATATYPE_BBOOL ? 'BOOL'
      : type === S.S7COMMP_SOFTDATATYPE_BYTE ? 'BYTE' : type === S.S7COMMP_SOFTDATATYPE_USINT ? 'USINT' : null;
    if (!dataType) return null;
    const packed = type === S.S7COMMP_SOFTDATATYPE_BOOL || (!optimized && type === S.S7COMMP_SOFTDATATYPE_BBOOL);
    const width = packed ? 1 : 8;
    let bit = 0;
    if (packed) {
      const record = field.attributeFlags >> 12;
      if (record === OffsetInfoType.StructElemStd) bit = field.getAttributeBitoffset();
      else if (record === OffsetInfoType.Std) bit = field.getBoolBitOffset(optimized);
      else bit = optimized ? field.getBitoffsetinfoOptimizedBitoffset() : field.getBoolBitOffset(false);
    }
    bytes += retain ? retainBase : volatileBase;
    const bits = bytes * 8 + bit + index * width;
    if (!Number.isInteger(bits) || bits < 0 || bits > maxUInt) return null;
    return new S7CommPlusDbMember(db & 0xffff, db, root, type, dataType, optimized, retain, bits, width);
  }
  return null;
}
