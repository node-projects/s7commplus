// Port of ClientApi/Browser.cs. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { Ids, Softdatatype as S } from '../constants.js';
import { ProtocolError } from '../binary.js';
import { PObject } from '../core/p-object.js';
import { PVartypeListElement } from '../core/p-vartype-list.js';
import { POffsetInfoType, type IOffsetInfoType1Dim, type IOffsetInfoTypeMDim, type IOffsetInfoTypeRelation,
  POffsetInfoTypeFbSfb } from '../core/p-offset-info-type.js';
import { offsetInfoTypeRelationInterface, offsetInfoType1DimInterface, offsetInfoTypeMDimInterface } from '../core/p-offset-info-type.js';
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { readClrArrayElement, readClrListElement } from '../internal/clr-array.js';
import { ValueUDInt } from '../core/primitive-values.js';
import { S7CommPlusSymbolCrc, SymbolCrcPathSegment } from '../internal/s7commplus-symbol-crc.js';
import { S7CommPlusArrayDimension } from '../browse-options.js';
import { browserDatatypeSizes, browserSupportedDatatypes } from './browser-tables.js';
import { bindClrInterface } from '../internal/clr-interface.js';
import { iterateClrList } from '../internal/clr-list.js';

export enum NodeType { Undefined, Root, Var, PrimitiveArray, Array, StructArray }
const emptyArrayDimensions = Object.freeze([]) as unknown as S7CommPlusArrayDimension[];

function checkedOffset(base: number, addition: number): number {
  const result = base + addition;
  if (result > 0xffffffff) throw Object.assign(new RangeError('Arithmetic operation resulted in an overflow.'), { name: 'OverflowException' });
  return result;
}

function castFailure(value: object, target: string): never {
  const name = value.constructor.name.replace(/^POffsetInfoType/, 'POffsetInfoType_');
  throw Object.assign(new TypeError(`Unable to cast object of type 'S7CommPlusDriver.${name}' to type 'S7CommPlusDriver.${target}'.`),
    { name: 'InvalidCastException' });
}
function offsetInterface<T>(offset: POffsetInfoType, marker: symbol, name: string): T {
  if (!(offset as unknown as Record<symbol, boolean>)[marker]) castFailure(offset, name);
  return bindClrInterface<T>(offset, marker);
}

class Node {
  nodeType = NodeType.Undefined;
  name: string | null = null;
  accessId = 0;
  softdatatype = 0;
  relationId = 0;
  vte: PVartypeListElement | null = null;
  arrayAdrOffsetOpt = 0;
  arrayAdrOffsetNonOpt = 0;
  childs: Node[] = [];
}
class VarRoot { nodes: Node[] = null!; }

export class VarInfo {
  name: string | null = null;
  accessSequence: string | null = null;
  symbolCrc = 0;
  softdatatype = 0;
  optAddress = 0;
  optBitoffset = 0;
  nonOptAddress = 0;
  nonOptBitoffset = 0;
  hmiVisible = true;
  hmiAccessible = true;
  arrayElementCount = 0;
  maxStringLength = 0;
  arrayDimensions: readonly S7CommPlusArrayDimension[] = emptyArrayDimensions;
  /** Retained for tag creation and indexed-symbol resolution. */
  symbolCrcPath: SymbolCrcPathSegment[] | null = null;
  containsIndexedArray = false;
  toString(): string | null { return this.name; }
}

export class Browser {
  private readonly root = new VarRoot();
  private objs: PObject[] | null = null;
  private varInfoList: VarInfo[] | null = null;

  constructor(private readonly expandPrimitiveArrayElements = false) { this.root.nodes = []; }
  getVarInfoList(): VarInfo[] | null { return this.varInfoList; }
  setTypeInfoContainerObjects(objs: PObject[] | null): void { this.objs = objs; }
  addBlockNode(nodeType: NodeType, name: string | null, accessId: number, relationId: number): void {
    this.root.nodes.push(Object.assign(new Node(), { nodeType, name, accessId, relationId }));
  }
  buildFlatList(): void {
    this.varInfoList = [];
    for (const node of iterateClrList(this.root.nodes)) {
      if (requireClrReference(requireClrReference(node).childs).length > 0) this.addFlatSubnodes(node, '', '', 0, 0, [], false, true, true);
    }
  }
  private addFlatSubnodes(node: Node, names: string, accessIds: string, optOffset: number,
    nonOptOffset: number, crcPath: SymbolCrcPathSegment[], containsIndexedArray: boolean,
    parentHmiVisible: boolean, parentHmiAccessible: boolean, fbRetainOffset = 0, fbVolatileOffset = 0): void {
    node = requireClrReference(node);
    const hmiVisible = parentHmiVisible && (node.vte == null || PVartypeListElement.prototype.getAttributeFlagHmiVisible.call(node.vte));
    const hmiAccessible = parentHmiAccessible && (node.vte == null || PVartypeListElement.prototype.getAttributeFlagHmiAccessible.call(node.vte));
    containsIndexedArray ||= node.nodeType === NodeType.Array || node.nodeType === NodeType.StructArray;
    let nextCrcPath = crcPath;
    const fb = node.vte?.offsetInfoType;
    if (fb instanceof POffsetInfoTypeFbSfb) {
      fbRetainOffset = checkedOffset(fbRetainOffset, fb.retainSectionOffset);
      fbVolatileOffset = checkedOffset(fbVolatileOffset, fb.volatileSectionOffset);
    }
    const id = node.accessId.toString(16).toUpperCase();
    switch (node.nodeType) {
      case NodeType.Root:
        names = (names ?? '') + (node.name ?? ''); accessIds = (accessIds ?? '') + id; break;
      case NodeType.Array:
        names = (names ?? '') + (node.name ?? ''); accessIds = (accessIds ?? '') + '.' + id;
        if (node.vte != null && requireClrReference(node.vte.offsetInfoType).hasRelation()) accessIds += '.1';
        nextCrcPath = Browser.replaceLastCrcSegmentWithArray(node, crcPath); break;
      case NodeType.StructArray:
        names = (names ?? '') + (node.name ?? ''); accessIds = (accessIds ?? '') + '.' + id + '.1';
        nextCrcPath = Browser.replaceLastCrcSegmentWithArray(node, crcPath); break;
      case NodeType.PrimitiveArray:
        names = (names ?? '') + '.' + (node.name ?? ''); accessIds = (accessIds ?? '') + '.' + id;
        nextCrcPath = [...requireClrArgument(crcPath, 'collection'), SymbolCrcPathSegment.array(node.name, node.softdatatype,
          Browser.getArrayLowerBound(node.vte?.offsetInfoType))]; break;
      default:
        names = (names ?? '') + '.' + (node.name ?? ''); accessIds = (accessIds ?? '') + '.' + id;
        nextCrcPath = [...requireClrArgument(crcPath, 'collection'), SymbolCrcPathSegment.member(node.name, node.softdatatype)]; break;
    }
    if (requireClrReference(node.childs).length === 0) {
      if (!this.isSoftdatatypeSupported(node.softdatatype)) return;
      const vte = node.vte!;
      const info = Object.assign(new VarInfo(), {
        name: names, accessSequence: accessIds, softdatatype: node.softdatatype,
        symbolCrc: containsIndexedArray ? 0 : S7CommPlusSymbolCrc.computeFromSegments(nextCrcPath),
        symbolCrcPath: nextCrcPath, hmiVisible, hmiAccessible,
        arrayElementCount: Browser.getArrayElementCount(node), arrayDimensions: Browser.getArrayDimensions(node),
        containsIndexedArray,
        maxStringLength: vte?.softdatatype === S.S7COMMP_SOFTDATATYPE_STRING || vte?.softdatatype === S.S7COMMP_SOFTDATATYPE_WSTRING
          ? vte.offsetInfoType?.maxStringLength() ?? 0 : 0,
        optAddress: (optOffset + (node.nodeType === NodeType.Array ? 0 : requireClrReference(requireClrReference(vte).offsetInfoType).optimizedAddress)) >>> 0,
        nonOptAddress: (nonOptOffset + (node.nodeType === NodeType.Array ? 0 : requireClrReference(requireClrReference(vte).offsetInfoType).nonoptimizedAddress)) >>> 0,
      });
      info.optAddress = checkedOffset(info.optAddress, PVartypeListElement.prototype.getBitoffsetinfoFlagRetain.call(requireClrReference(vte))
        ? fbRetainOffset : fbVolatileOffset);
      if (node.softdatatype === S.S7COMMP_SOFTDATATYPE_BOOL) {
        info.optBitoffset = PVartypeListElement.prototype.getAttributeBitoffset.call(requireClrReference(vte));
        info.nonOptBitoffset = PVartypeListElement.prototype.getBitoffsetinfoFlagClassic.call(vte)
          ? PVartypeListElement.prototype.getBitoffsetinfoNonoptimizedBitoffset.call(vte) : PVartypeListElement.prototype.getAttributeBitoffset.call(vte);
      } else if (node.softdatatype === S.S7COMMP_SOFTDATATYPE_BBOOL) {
        info.optBitoffset = PVartypeListElement.prototype.getBitoffsetinfoOptimizedBitoffset.call(requireClrReference(vte));
      }
      requireClrReference(this.varInfoList).push(info);
    } else {
      if (node.vte) {
        switch (node.nodeType) {
          case NodeType.Array:
            optOffset = requireClrReference(node.vte.offsetInfoType).optimizedAddress;
            nonOptOffset = requireClrReference(node.vte.offsetInfoType).nonoptimizedAddress; break;
          case NodeType.StructArray:
            optOffset = (optOffset + node.arrayAdrOffsetOpt) >>> 0;
            nonOptOffset = (nonOptOffset + node.arrayAdrOffsetNonOpt) >>> 0; break;
          default:
            optOffset = (optOffset + requireClrReference(node.vte.offsetInfoType).optimizedAddress) >>> 0;
            nonOptOffset = (nonOptOffset + requireClrReference(node.vte.offsetInfoType).nonoptimizedAddress) >>> 0; break;
        }
      }
      for (const sub of iterateClrList(node.childs)) {
        requireClrReference(sub);
        this.addFlatSubnodes(sub, names, accessIds,
          (optOffset + (sub.nodeType === NodeType.Array ? sub.arrayAdrOffsetOpt : 0)) >>> 0,
          (nonOptOffset + (sub.nodeType === NodeType.Array ? sub.arrayAdrOffsetNonOpt : 0)) >>> 0,
          nextCrcPath, containsIndexedArray, hmiVisible, hmiAccessible, fbRetainOffset, fbVolatileOffset);
      }
    }
  }
  private static replaceLastCrcSegmentWithArray(node: Node, crcPath: SymbolCrcPathSegment[]): SymbolCrcPathSegment[] {
    const path = [...requireClrArgument(crcPath, 'collection')];
    if (path.length > 0) path[path.length - 1] = SymbolCrcPathSegment.array(requireClrReference(path[path.length - 1]).memberName,
      requireClrReference(node).softdatatype, Browser.getArrayLowerBound(node.vte?.offsetInfoType));
    return path;
  }
  static getArrayLowerBound(offset?: POffsetInfoType | null): number {
    if ((offset as POffsetInfoType & IOffsetInfoType1Dim)?.[offsetInfoType1DimInterface]) return bindClrInterface<IOffsetInfoType1Dim>(offset!, offsetInfoType1DimInterface).getArrayLowerBounds();
    if ((offset as POffsetInfoType & IOffsetInfoTypeMDim)?.[offsetInfoTypeMDimInterface]) return bindClrInterface<IOffsetInfoTypeMDim>(offset!, offsetInfoTypeMDimInterface).getArrayLowerBounds();
    return 0;
  }
  private static getArrayElementCount(node: Node): number {
    node = requireClrReference(node);
    if (node.nodeType !== NodeType.PrimitiveArray) return 0;
    const offset = node.vte?.offsetInfoType;
    if ((offset as POffsetInfoType & IOffsetInfoType1Dim)?.[offsetInfoType1DimInterface]) return bindClrInterface<IOffsetInfoType1Dim>(offset!, offsetInfoType1DimInterface).getArrayElementCount();
    if ((offset as POffsetInfoType & IOffsetInfoTypeMDim)?.[offsetInfoTypeMDimInterface]) return bindClrInterface<IOffsetInfoTypeMDim>(offset!, offsetInfoTypeMDimInterface).getArrayElementCount();
    return 0;
  }
  private static getArrayDimensions(node: Node): S7CommPlusArrayDimension[] {
    node = requireClrReference(node);
    if (node.nodeType !== NodeType.PrimitiveArray) return emptyArrayDimensions;
    const offset = node.vte?.offsetInfoType;
    if ((offset as POffsetInfoType & IOffsetInfoType1Dim)?.[offsetInfoType1DimInterface]) {
      const one = bindClrInterface<IOffsetInfoType1Dim>(offset!, offsetInfoType1DimInterface);
      const count = one.getArrayElementCount();
      if (count === 0) return emptyArrayDimensions;
      const dimensions = [new S7CommPlusArrayDimension(one.getArrayLowerBounds(), count)];
      Object.defineProperty(dimensions, 'length', { writable: false });
      return Object.seal(dimensions);
    }
    if ((offset as POffsetInfoType & IOffsetInfoTypeMDim)?.[offsetInfoTypeMDimInterface]) {
      const multi = bindClrInterface<IOffsetInfoTypeMDim>(offset!, offsetInfoTypeMDimInterface);
      const bounds = multi.getMdimArrayLowerBounds(), counts = multi.getMdimArrayElementCount();
      const dimensions: S7CommPlusArrayDimension[] = [];
      for (let i = requireClrReference(counts).length - 1; i >= 0; i--) {
        if (counts[i] > 0) dimensions.push(new S7CommPlusArrayDimension(readClrArrayElement(bounds, i), counts[i]));
      }
      return dimensions;
    }
    return emptyArrayDimensions;
  }
  buildTree(): void {
    for (let i = 0; i < this.root.nodes.length; i++) {
      for (const object of iterateClrList(this.objs)) {
        if (requireClrReference(object).relationId === requireClrReference(readClrListElement(this.root.nodes, i)).relationId) {
          this.addSubNodes(this.root.nodes[i], object); break;
        }
      }
    }
  }
  private addSubNodes(node: Node, object: PObject, ancestors = new Set<number>()): void {
    object = requireClrReference(object);
    if (!object.vartypeList) return;
    if (ancestors.has(object.relationId)) throw new ProtocolError('Cyclic symbol type relation');
    const nextAncestors = new Set(ancestors).add(object.relationId);
    let elementIndex = 0;
    for (const vte of iterateClrList(object.vartypeList.elements)) {
      const name = readClrListElement(requireClrReference(object.varnameList).names, elementIndex);
      const subnode = Object.assign(new Node(), { name, softdatatype: requireClrReference(vte).softdatatype, accessId: vte.lid, vte });
      requireClrReference(requireClrReference(node).childs).push(subnode);
      const offset = requireClrReference(vte.offsetInfoType);
      if (offset.is1Dim()) {
        const one = offsetInterface<IOffsetInfoType1Dim>(offset, offsetInfoType1DimInterface, 'IOffsetInfoType_1Dim');
        const count = one.getArrayElementCount(), lowerBound = one.getArrayLowerBounds();
        if ((!offset.hasRelation() || Browser.isOpaqueSystemDatatype(vte.softdatatype)) && !this.expandPrimitiveArrayElements) {
          subnode.nodeType = NodeType.PrimitiveArray;
        } else {
          for (let i = 0; i < count; i++) this.addArrayNode(subnode, vte, `[${i + lowerBound}]`, i, i, nextAncestors);
        }
      } else if (offset.isMDim()) {
        const multi = offsetInterface<IOffsetInfoTypeMDim>(offset, offsetInfoTypeMDimInterface, 'IOffsetInfoType_MDim');
        const count = multi.getArrayElementCount();
        multi.getArrayLowerBounds();
        const counts = multi.getMdimArrayElementCount(), bounds = multi.getMdimArrayLowerBounds();
        if ((!offset.hasRelation() || Browser.isOpaqueSystemDatatype(vte.softdatatype)) && !this.expandPrimitiveArrayElements) {
          subnode.nodeType = NodeType.PrimitiveArray;
        } else {
          let actualDimensions = 0;
          for (let d = 0; d < 6; d++) if (readClrArrayElement(counts, d) > 0) actualDimensions++;
          if (count > 0 && actualDimensions > 0) {
            let n = 1, id = 0;
            const indices = [0, 0, 0, 0, 0, 0];
            do {
              const parts = [];
              for (let j = actualDimensions - 1; j >= 0; j--) parts.push(indices[j] + readClrArrayElement(bounds, j));
              this.addArrayNode(subnode, vte, '[' + parts.join(',') + ']', id, n - 1, nextAncestors);
              indices[0] = (indices[0] + 1) >>> 0;
              // Boolean array rows begin at access IDs divisible by eight.
              if (S.hasAlignedArrayRows(vte.softdatatype) && indices[0] >= counts[0] && counts[0] % 8 !== 0)
                id = (id + 8 - indices[0] % 8) >>> 0;
              for (let dim = 0; dim < 5; dim++) {
                if (indices[dim] >= counts[dim]) { indices[dim] = 0; indices[dim + 1] = (indices[dim + 1] + 1) >>> 0; }
              }
              id = (id + 1) >>> 0; n = (n + 1) >>> 0;
            } while (n <= count);
          }
        }
      } else if (offset.hasRelation()) {
        const relation = offsetInterface<IOffsetInfoTypeRelation>(offset, offsetInfoTypeRelationInterface, 'IOffsetInfoType_Relation');
        for (const related of iterateClrList(this.objs)) {
          if (requireClrReference(related).relationId === relation.getRelationId()) {
            this.addSubNodes(subnode, related, nextAncestors); break;
          }
        }
      }
      elementIndex++;
    }
  }
  /** Shared body of the C# one-dimensional and multidimensional array loops. */
  private addArrayNode(parent: Node, vte: PVartypeListElement, name: string, accessId: number,
    elementIndex: number, ancestors: Set<number>): void {
    const offset = requireClrReference(vte.offsetInfoType);
    const structured = offset.hasRelation() && !Browser.isOpaqueSystemDatatype(vte.softdatatype);
    const node = Object.assign(new Node(), { nodeType: structured ? NodeType.StructArray : NodeType.Array,
      name, accessId, softdatatype: vte.softdatatype, vte });
    if (structured) {
      parent.childs.push(node);
      const relation = offsetInterface<IOffsetInfoTypeRelation>(offset, offsetInfoTypeRelationInterface, 'IOffsetInfoType_Relation');
      for (const related of iterateClrList(this.objs)) {
        if (requireClrReference(related).relationId === relation.getRelationId()) {
          const value = PObject.prototype.getAttribute.call(related, Ids.TI_TComSize);
          if (value != null && !(value instanceof ValueUDInt)) castFailure(value, 'ValueUDInt');
          const size = ValueUDInt.prototype.getValue.call(requireClrReference(value) as ValueUDInt);
          node.arrayAdrOffsetOpt = node.arrayAdrOffsetNonOpt = Math.imul(elementIndex, size) >>> 0;
          this.addSubNodes(node, related, ancestors); break;
        }
      }
    } else {
      node.arrayAdrOffsetOpt = node.arrayAdrOffsetNonOpt = Math.imul(elementIndex, this.getSizeOfDatatype(vte)) >>> 0;
      parent.childs.push(node);
    }
  }
  private getSizeOfDatatype(vte: PVartypeListElement): number {
    vte = requireClrReference(vte);
    if (vte.softdatatype === S.S7COMMP_SOFTDATATYPE_STRING || vte.softdatatype === S.S7COMMP_SOFTDATATYPE_WSTRING) {
      const offset = requireClrReference(vte.offsetInfoType);
      return (offset.maxStringLength() + 2) >>> 0;
    }
    return browserDatatypeSizes.get(vte.softdatatype) ?? 0;
  }
  private static isOpaqueSystemDatatype(softdatatype: number): boolean { return softdatatype === S.S7COMMP_SOFTDATATYPE_DTL; }
  private isSoftdatatypeSupported(softdatatype: number): boolean { return browserSupportedDatatypes.has(softdatatype); }
}
