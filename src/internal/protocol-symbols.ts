// Symbol/tag construction algorithms from S7CommPlusProtocolSession.cs. LGPL-3.0-or-later.
import { ItemAddress } from '../address.js';
import { S7CommPlusArrayDimension } from '../browse-options.js';
import { Softdatatype as S } from '../constants.js';
import { Browser, VarInfo } from '../client-api/browser.js';
import { PlcTags } from '../client-api/plc-tags.js';
import type { PlcTag } from '../client-api/plc-tag.js';
import { PVartypeListElement } from '../core/p-vartype-list.js';
import { offsetInfoType1DimInterface, offsetInfoTypeMDimInterface,
  type IOffsetInfoType1Dim, type IOffsetInfoTypeMDim } from '../core/p-offset-info-type.js';
import { S7CommPlusSymbolCrc, SymbolCrcPathSegment } from './s7commplus-symbol-crc.js';
import { isNullOrWhiteSpace, tryParseInvariantInt32 } from './string-compatibility.js';
import { requireClrArgument, requireClrReference } from './clr-reference.js';
import { readClrArrayElement, readClrListElement } from './clr-array.js';
import { bindClrInterface } from './clr-interface.js';

const emptyAccessIds: number[] = Object.freeze([]) as unknown as number[];
function overflow(): never { throw Object.assign(new RangeError('Arithmetic operation resulted in an overflow.'), { name: 'OverflowException' }); }
const checkedUInt = (value: number): number => {
  if (!Number.isSafeInteger(value) || value < 0 || value > 0xffffffff) overflow();
  return value;
};
const checkedCount = (value: number): number => {
  if (!Number.isInteger(value) || value < 0 || value > 0x7fffffff) overflow();
  return value;
};
function argument(message: string, parameter: string): never {
  throw Object.assign(new TypeError(`${message} (Parameter '${parameter}')`), { name: 'ArgumentException', paramName: parameter });
}
function range(count: number): number[] {
  checkedCount(count);
  if (count === 0) return emptyAccessIds;
  const result = Array.from({ length: count }, (_, index) => index);
  Object.defineProperty(result, 'length', { writable: false });
  return Object.seal(result);
}
export class S7CommPlusProtocolSymbols {
  static accumulateTraceAddressMetadata(info: VarInfo, type: PVartypeListElement | null): void {
    const offset = type?.offsetInfoType;
    if (!offset) return;
    info.optAddress = checkedUInt(info.optAddress + offset.optimizedAddress);
    info.nonOptAddress = checkedUInt(info.nonOptAddress + offset.nonoptimizedAddress);
    if (type!.softdatatype === S.S7COMMP_SOFTDATATYPE_BOOL) {
      info.optBitoffset = type!.getAttributeBitoffset();
      info.nonOptBitoffset = type!.getBitoffsetinfoFlagClassic() ? type!.getBitoffsetinfoNonoptimizedBitoffset() : type!.getAttributeBitoffset();
    } else if (type!.softdatatype === S.S7COMMP_SOFTDATATYPE_BBOOL) info.optBitoffset = type!.getBitoffsetinfoOptimizedBitoffset();
    else { info.optBitoffset = 0; info.nonOptBitoffset = 0; }
  }
  static isAggregatePrimitiveArray(varType: PVartypeListElement | null, remainingSymbol: string | null): boolean {
    varType = requireClrArgument(varType, 'varType');
    return (remainingSymbol == null || remainingSymbol.length === 0)
      && (requireClrReference(varType.offsetInfoType).is1Dim() || requireClrReference(varType.offsetInfoType).isMDim());
  }
  static createItemAddress(varInfo: VarInfo | null): ItemAddress {
    const address = new ItemAddress(requireClrReference(varInfo).accessSequence);
    address.symbolCrc = varInfo!.containsIndexedArray ? 0 : varInfo!.symbolCrcPath == null
      ? varInfo!.symbolCrc : S7CommPlusSymbolCrc.computeFromSegments(varInfo!.symbolCrcPath);
    varInfo!.symbolCrc = address.symbolCrc;
    return address;
  }
  static createAggregateArrayElementAddress(aggregateAccessSequence: string | null, accessId: number, requiresRelationSelector = false): ItemAddress {
    if (isNullOrWhiteSpace(aggregateAccessSequence)) argument('An aggregate access sequence is required.', 'aggregateAccessSequence');
    return new ItemAddress(`${aggregateAccessSequence}.${checkedUInt(accessId).toString(16).toUpperCase()}${requiresRelationSelector ? '.1' : ''}`);
  }
  private static isStructLikeSoftdatatype(softdatatype: number): boolean {
    return softdatatype === S.S7COMMP_SOFTDATATYPE_STRUCT || softdatatype === S.S7COMMP_SOFTDATATYPE_BLOCKFB
      || softdatatype === S.S7COMMP_SOFTDATATYPE_BLOCKFC || softdatatype === S.S7COMMP_SOFTDATATYPE_BLOCKUDT;
  }
  private static supportsAggregateElementExpansion(softdatatype: number): boolean {
    return !this.isStructLikeSoftdatatype(softdatatype) && softdatatype !== S.S7COMMP_SOFTDATATYPE_FOLDER;
  }
  private static requiresArrayElementRelationSelector(softdatatype: number): boolean {
    return this.isStructLikeSoftdatatype(softdatatype) || softdatatype === S.S7COMMP_SOFTDATATYPE_DTL;
  }
  private static getAggregateArrayDimensions(varType: PVartypeListElement): number[] {
    const offset = varType.offsetInfoType;
    if (!(offset as unknown as IOffsetInfoTypeMDim | null)?.[offsetInfoTypeMDimInterface]) return [];
    const multi = bindClrInterface<IOffsetInfoTypeMDim>(offset!, offsetInfoTypeMDimInterface);
    const counts: number[] = [];
    for (const count of requireClrArgument(multi.getMdimArrayElementCount(), 'source')) {
      if (count === 0) break;
      counts.push(count);
    }
    return counts.reverse();
  }
  static getArrayDeclaration(varType: PVartypeListElement): S7CommPlusArrayDimension[] {
    const offset = varType.offsetInfoType;
    if ((offset as unknown as IOffsetInfoTypeMDim | null)?.[offsetInfoTypeMDimInterface]) {
      const counts = this.getAggregateArrayDimensions(varType);
      const bounds = bindClrInterface<IOffsetInfoTypeMDim>(offset!, offsetInfoTypeMDimInterface).getMdimArrayLowerBounds();
      return counts.map((count, i) => new S7CommPlusArrayDimension(readClrArrayElement(bounds, counts.length - 1 - i), count));
    }
    if ((offset as unknown as IOffsetInfoType1Dim | null)?.[offsetInfoType1DimInterface]) {
      const one = bindClrInterface<IOffsetInfoType1Dim>(offset!, offsetInfoType1DimInterface);
      const count = one.getArrayElementCount();
      if (count !== 0) return [new S7CommPlusArrayDimension(one.getArrayLowerBounds(), count)];
    }
    return [];
  }
  static createResolvedPlcTag(varInfo: VarInfo | null): PlcTag | null;
  static createResolvedPlcTag(varInfo: VarInfo | null, varType: PVartypeListElement | null, isAggregateArray: boolean): PlcTag | null;
  static createResolvedPlcTag(varInfo: VarInfo | null, varType?: PVartypeListElement | null, isAggregateArray?: boolean): PlcTag | null {
    if (arguments.length > 1) {
      // Private source overload: address/CRC mutations precede datatype access.
      const address = this.createItemAddress(varInfo);
      const maxStringLength = requireClrReference(varType).offsetInfoType?.maxStringLength() ?? 0;
      const tag = PlcTags.tagFactory(varInfo!.name!, address, varType!.softdatatype, isAggregateArray!, maxStringLength);
      tag?.setTraceAddressMetadata(varInfo!);
      if (!isAggregateArray || tag == null) return tag;
      tag.setArrayDimensions(this.getArrayDeclaration(varType!));
      if (!this.supportsAggregateElementExpansion(varType!.softdatatype)) return tag;
      const elementTags = this.getAggregateArrayElementAccessIds(varType!)
        .map(accessId => {
          const elementAddress = this.createAggregateArrayElementAddress(varInfo!.accessSequence,
            accessId, requireClrReference(varType!.offsetInfoType).hasRelation());
          return PlcTags.tagFactory(`${varInfo!.name ?? ''}[#${accessId}]`, elementAddress, varType!.softdatatype, false, maxStringLength);
        }).filter((element): element is PlcTag => element !== null);
      tag.setAggregateElements(elementTags, this.getAggregateArrayDimensions(varType!));
      return tag;
    }
    varInfo = requireClrArgument(varInfo, 'varInfo');
    if (isNullOrWhiteSpace(varInfo.name)) argument('Browse metadata must contain a symbol name.', 'varInfo');
    if (isNullOrWhiteSpace(varInfo.accessSequence)) argument('Browse metadata must contain an access sequence.', 'varInfo');
    const address = this.createItemAddress(varInfo);
    const aggregate = varInfo.arrayElementCount > 0;
    const tag = PlcTags.tagFactory(varInfo.name!, address, varInfo.softdatatype, aggregate, varInfo.maxStringLength);
    tag?.setTraceAddressMetadata(varInfo);
    if (!aggregate || tag == null) return tag;
    tag.setArrayDimensions(varInfo.arrayDimensions);
    if (!this.supportsAggregateElementExpansion(varInfo.softdatatype)) return tag;
    const elementTags = this.getAggregateArrayElementAccessIdsFromVarInfo(varInfo)
      .map(accessId => PlcTags.tagFactory(`${varInfo.name}[#${accessId}]`, this.createAggregateArrayElementAddress(
        varInfo.accessSequence, accessId, this.requiresArrayElementRelationSelector(varInfo.softdatatype)), varInfo.softdatatype, false, varInfo.maxStringLength))
      .filter((element): element is PlcTag => element !== null);
    const dimensions = varInfo.arrayDimensions?.length > 1 ? varInfo.arrayDimensions.map(d => requireClrReference(d).elementCount) : [];
    tag.setAggregateElements(elementTags, dimensions);
    return tag;
  }
  private static getAggregateArrayElementAccessIdsFromVarInfo(varInfo: VarInfo | null): number[] {
    varInfo = requireClrReference(varInfo);
    if (varInfo.arrayElementCount === 0) return emptyAccessIds;
    const dimensions = varInfo.arrayDimensions ?? [];
    if (dimensions.length <= 1) return range(varInfo.arrayElementCount);
    const logicalCounts = [...dimensions].reverse().map(dimension => requireClrReference(dimension).elementCount);
    const physicalCounts = [...logicalCounts];
    if (S.hasAlignedArrayRows(varInfo.softdatatype)) {
      const remainder = physicalCounts[0] % 8;
      if (remainder !== 0) physicalCounts[0] = (physicalCounts[0] + 8 - remainder) >>> 0;
    }
    const strides = Array<number>(logicalCounts.length).fill(0); strides[0] = 1;
    for (let dimension = 1; dimension < strides.length; dimension++)
      strides[dimension] = checkedUInt(strides[dimension - 1] * physicalCounts[dimension - 1]);
    checkedCount(varInfo.arrayElementCount);
    const accessIds: number[] = [];
    this.addAggregateArrayAccessIds(logicalCounts, strides, logicalCounts.length - 1, 0, accessIds);
    return accessIds;
  }
  static getAggregateArrayElementAccessIds(source: PVartypeListElement | VarInfo | null): number[] {
    if (source instanceof VarInfo) return this.getAggregateArrayElementAccessIdsFromVarInfo(source);
    const varType = requireClrArgument(source, 'varType');
    const offset = varType.offsetInfoType;
    if ((offset as unknown as IOffsetInfoType1Dim | null)?.[offsetInfoType1DimInterface])
      return range(bindClrInterface<IOffsetInfoType1Dim>(offset!, offsetInfoType1DimInterface).getArrayElementCount());
    if (!(offset as unknown as IOffsetInfoTypeMDim | null)?.[offsetInfoTypeMDimInterface]) return emptyAccessIds;
    const multi = bindClrInterface<IOffsetInfoTypeMDim>(offset!, offsetInfoTypeMDimInterface);
    const logicalCounts: number[] = [];
    for (const count of requireClrArgument(multi.getMdimArrayElementCount(), 'source')) { if (count <= 0) break; logicalCounts.push(count); }
    if (logicalCounts.length === 0) return emptyAccessIds;
    const physicalCounts = [...logicalCounts];
    if (S.hasAlignedArrayRows(varType.softdatatype)) {
      const remainder = physicalCounts[0] % 8;
      if (remainder !== 0) physicalCounts[0] = (physicalCounts[0] + 8 - remainder) >>> 0;
    }
    const strides = Array<number>(logicalCounts.length).fill(0); strides[0] = 1;
    for (let dimension = 1; dimension < strides.length; dimension++)
      strides[dimension] = checkedUInt(strides[dimension - 1] * physicalCounts[dimension - 1]);
    checkedCount(multi.getArrayElementCount());
    const accessIds: number[] = [];
    this.addAggregateArrayAccessIds(logicalCounts, strides, logicalCounts.length - 1, 0, accessIds);
    return accessIds;
  }
  private static addAggregateArrayAccessIds(logicalCounts: number[] | null, strides: number[] | null, dimension: number, baseAccessId: number, accessIds: number[] | null): void {
    for (let index = 0; index < readClrListElement(logicalCounts, dimension); index++) {
      const accessId = checkedUInt(baseAccessId + checkedUInt(index * readClrListElement(strides, dimension)));
      if (dimension === 0) requireClrReference(accessIds).push(accessId);
      else this.addAggregateArrayAccessIds(logicalCounts, strides, dimension - 1, accessId, accessIds);
    }
  }
  static tryCreateResolvedPrimitiveArrayElement(aggregateVariable: VarInfo | null, requestedSymbol: string | null, indicesText: string | null): { resolved: boolean; tag: PlcTag | null } {
    const missing = { resolved: false, tag: null };
    if (aggregateVariable == null || aggregateVariable.arrayElementCount === 0
      || isNullOrWhiteSpace(aggregateVariable.accessSequence) || isNullOrWhiteSpace(requestedSymbol)) return missing;
    const dimensions = aggregateVariable.arrayDimensions ?? [], indexParts = requireClrReference(indicesText).split(',');
    if (dimensions.length === 0 || indexParts.length !== dimensions.length) return missing;
    const normalizedIndices: number[] = [];
    for (let dimensionIndex = 0; dimensionIndex < indexParts.length; dimensionIndex++) {
      const index = tryParseInvariantInt32(indexParts[dimensionIndex]);
      if (index === null) return missing;
      const dimension = requireClrReference(dimensions[dimensionIndex]), normalizedIndex = index - dimension.lowerBound;
      if (normalizedIndex < 0 || normalizedIndex >= dimension.elementCount) return missing;
      normalizedIndices.push(normalizedIndex);
    }
    let accessId = 0, stride = 1;
    for (let dimensionIndex = dimensions.length - 1; dimensionIndex >= 0; dimensionIndex--) {
      accessId = checkedUInt(accessId + checkedUInt(normalizedIndices[dimensionIndex] * stride));
      let physicalElementCount = dimensions[dimensionIndex].elementCount;
      if (dimensionIndex === dimensions.length - 1 && dimensions.length > 1 && S.hasAlignedArrayRows(aggregateVariable.softdatatype)) {
        const remainder = physicalElementCount % 8;
        if (remainder !== 0) physicalElementCount = (physicalElementCount + 8 - remainder) >>> 0;
      }
      stride = checkedUInt(stride * physicalElementCount);
    }
    const tag = PlcTags.tagFactory(requestedSymbol!, this.createAggregateArrayElementAddress(aggregateVariable.accessSequence,
      accessId, this.requiresArrayElementRelationSelector(aggregateVariable.softdatatype)), aggregateVariable.softdatatype, false, aggregateVariable.maxStringLength);
    return { resolved: tag !== null, tag };
  }
  static addSymbolCrcSegment(varInfo: VarInfo | null, levelName: string | null, varType: PVartypeListElement | null): void {
    varInfo = requireClrReference(varInfo);
    if (varInfo.symbolCrcPath == null) varInfo.symbolCrcPath = [];
    varType = requireClrReference(varType);
    if (requireClrReference(varType.offsetInfoType).is1Dim() || requireClrReference(varType.offsetInfoType).isMDim())
      varInfo.symbolCrcPath.push(SymbolCrcPathSegment.array(levelName, varType.softdatatype, Browser.getArrayLowerBound(varType.offsetInfoType!)));
    else varInfo.symbolCrcPath.push(SymbolCrcPathSegment.member(levelName, varType.softdatatype));
  }
}
