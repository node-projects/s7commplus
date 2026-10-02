// Browse/GetTypeInformation from S7CommPlusProtocolSession.cs. LGPL-3.0-or-later.
import { Ids, Softdatatype as S } from '../constants.js';
import { ItemAddress } from '../address.js';
import { Browser, NodeType, VarInfo } from '../client-api/browser.js';
import type { PlcTagValueSession } from '../client-api/plc-tag-operations.js';
import { ValueRID, ValueWString, ValueDInt, ValueUDInt, ValueUDIntArray } from '../core/primitive-values.js';
import { ValueStruct } from '../core/struct-values.js';
import { ExploreRequest } from '../core/explore-request.js';
import type { PlcTag } from '../client-api/plc-tag.js';
import type { IOffsetInfoType1Dim, IOffsetInfoTypeMDim, IOffsetInfoTypeRelation } from '../core/p-offset-info-type.js';
import { offsetInfoTypeRelationInterface, offsetInfoType1DimInterface, offsetInfoTypeMDimInterface } from '../core/p-offset-info-type.js';
import { S7CommPlusProtocolSymbols } from './protocol-symbols.js';
import type { PObject } from '../core/p-object.js';
import { S7CommPlusProtocolRequests } from './protocol-requests.js';
import type { IS7CommPlusProtocolSession } from './protocol-session.js';
import type { PVartypeListElement } from '../core/p-vartype-list.js';
import { tryParseInvariantInt32 } from './string-compatibility.js';
import { requireClrArgument, requireClrReference } from './clr-reference.js';
import { readClrArrayElement } from './clr-array.js';
import { bindClrInterface } from './clr-interface.js';

// CLR casts accept null; the following GetValue dereference is what fails.
function browseValue<T>(value: unknown, expected: abstract new (...args: any[]) => T): T {
  if (value != null && !(value instanceof expected)) {
    throw Object.assign(new TypeError(`Unable to cast object of type 'S7CommPlusDriver.${(value as object).constructor.name}' to type 'S7CommPlusDriver.${expected.name}'.`),
      { name: 'InvalidCastException' });
  }
  return requireClrReference(value as T | null);
}
function missingExploreObject(): never {
  throw Object.assign(new Error('Sequence contains no matching element'), { name: 'InvalidOperationException' });
}
function symbolFailure(message: string): never {
  throw Object.assign(new Error(message), { name: 'Exception' });
}
function symbolArgument(message: string): never {
  throw Object.assign(new TypeError(`${message} (Parameter 'symbol')`), { name: 'ArgumentException', paramName: 'symbol' });
}
function symbolRange(message: string, actualValue?: number): never {
  throw Object.assign(new RangeError(`${message} (Parameter 'symbol')${actualValue === undefined ? '' : `\nActual value was ${actualValue}.`}`),
    { name: 'ArgumentOutOfRangeException', paramName: 'symbol', actualValue: actualValue ?? null });
}
function arrayOffset<T>(offset: unknown, marker: symbol, interfaceName: string): T {
  if (offset != null && !(offset as Record<symbol, boolean>)[marker]) {
    const name = (offset as object).constructor.name.replace(/^POffsetInfoType/, 'POffsetInfoType_');
    throw Object.assign(new TypeError(`Unable to cast object of type 'S7CommPlusDriver.${name}' to type 'S7CommPlusDriver.${interfaceName}'.`), { name: 'InvalidCastException' });
  }
  return bindClrInterface<T>(requireClrReference(offset as object | null), marker);
}

// CLR Regex \d operates on UTF-16 characters, excluding supplementary digits.
const decimalDigit = '(?:(?=[\\u0000-\\uffff])\\p{Decimal_Number})';
const oneDimIndex = new RegExp(`^\\[(-?${decimalDigit}+)\\]`, 'u');
const multiDimIndex = new RegExp(`^\\[( ?-?${decimalDigit}+ ?(, ?-?${decimalDigit}+ ?)+)\\]`, 'u');

/** Protocol-session browsing algorithms, shared with the native client transport. */
export class BrowseEntry {
  name: string | null = null;
  softdatatype = 0;
  lid = 0;
  symbolCrc = 0;
  accessSequence: string | null = null;
}
export class BrowseData {
  dbName: string | null = null;
  dbNumber = 0;
  dbBlockRelid = 0;
  dbBlockTiRelid = 0;
  variables: BrowseEntry[] = [];
}
export class DatablockInfo {
  dbName = ''; dbNumber = 0; dbBlockRelid = 0; dbBlockTiRelid = 0;
}
export class S7CommPlusProtocolBrowser {
  private readonly requests: S7CommPlusProtocolRequests;
  private typeInfoList: PObject[] = [];
  private dbInfoList: DatablockInfo[] | null = null;
  reset(): void { this.typeInfoList = []; this.dbInfoList = null; }
  constructor(session: IS7CommPlusProtocolSession, private readonly values: Pick<PlcTagValueSession, 'readValues'>) {
    this.requests = new S7CommPlusProtocolRequests(session);
  }
  async getTypeInformation(exploreId: number): Promise<{ result: number; objList: PObject[] }> {
    const { result, response } = await this.requests.explore(exploreId, null, 1, 0);
    return { result, objList: result === 0 ? response!.objects! : [] };
  }
  async getListOfDatablocks(dbInfoList: DatablockInfo[] = []): Promise<{ result: number; dbInfoList: DatablockInfo[] }> {
    const request = new ExploreRequest(2);
    request.exploreId = Ids.NativeObjects_thePLCProgram_Rid; request.exploreRequestId = Ids.None;
    request.exploreChildsRecursive = 1; request.exploreParents = 0;
    request.addressList.push(Ids.ObjectVariableTypeName);
    const filter = new ValueStruct(Ids.Filter);
    filter.addStructElement(Ids.FilterOperation, new ValueDInt(8));
    filter.addStructElement(Ids.AddressCount, new ValueUDInt(0));
    filter.addStructElement(Ids.Address, new ValueUDIntArray(Array(32).fill(0)));
    filter.addStructElement(Ids.FilterValue, new ValueRID(Ids.DB_Class_Rid)); request.filterData = filter;
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, dbInfoList };
    for (const object of response!.objects!) {
      if (object.classId !== Ids.DB_Class_Rid || object.relationId >>> 16 !== 0x8a0e) continue;
      const name = browseValue(object.getAttribute(Ids.ObjectVariableTypeName), ValueWString);
      dbInfoList.push(Object.assign(new DatablockInfo(), { dbName: name.getValue(), dbNumber: object.relationId & 0xffff, dbBlockRelid: object.relationId }));
    }
    const read = await this.values.readValues(dbInfoList.filter(data => data.dbNumber > 0)
      .map(data => new ItemAddress(data.dbBlockRelid, Ids.DB_ValueActual, [1])));
    if (read.result !== 0) return { result: read.result, dbInfoList };
    for (let index = 0; index < read.values.length; index++) {
      if (index >= read.errors.length || index >= dbInfoList.length) throw new RangeError('Invalid block read results');
      if (read.errors[index] !== 0n) continue;
      const rid = browseValue(read.values[index], ValueRID);
      dbInfoList[index].dbBlockTiRelid = rid.getValue();
    }
    return { result: 0, dbInfoList: dbInfoList.filter(data => data.dbBlockTiRelid !== 0) };
  }
  async getTypeInfoByRelId(relationId: number): Promise<PObject | null> {
    let object = this.typeInfoList.find(type => type.relationId === relationId);
    if (!object) {
      const { result, objList } = await this.getTypeInformation(relationId);
      if (result !== 0) symbolFailure('Could not get type info');
      this.typeInfoList.push(...objList);
      object = this.typeInfoList.find(type => type.relationId === relationId);
    }
    return object ?? null;
  }
  private parseSymbolLevel(symbol: { text: string }): string {
    requireClrReference(symbol.text);
    if (symbol.text.startsWith('"')) {
      const index = symbol.text.indexOf('"', 1);
      if (index < 0) symbolFailure('Symbol syntax error');
      const level = symbol.text.slice(1, index); symbol.text = symbol.text.slice(index + 1);
      if (symbol.text.startsWith('.')) symbol.text = symbol.text.slice(1);
      return level;
    }
    let index = symbol.text.indexOf('.');
    if (symbol.text.length === 0) throw Object.assign(
      new RangeError("Index was out of range. Must be non-negative and less than or equal to the size of the collection. (Parameter 'startIndex')"),
      { name: 'ArgumentOutOfRangeException', paramName: 'startIndex', actualValue: null });
    const array = symbol.text.indexOf('[', 1);
    if (array >= 0 && (array < index || index < 0)) index = array;
    if (index < 0) { const level = symbol.text; symbol.text = ''; return level; }
    const level = symbol.text.slice(0, index); symbol.text = symbol.text.slice(index);
    if (symbol.text.startsWith('.')) symbol.text = symbol.text.slice(1);
    return level;
  }
  private calcAccessSeqFor1DimArray(symbol: { text: string }, varType: PVartypeListElement, varInfo: VarInfo): void {
    const match = oneDimIndex.exec(requireClrArgument(symbol.text, 'input'));
    if (!match) symbolArgument("Expected a one-dimensional array index such as '[1]'.");
    this.parseSymbolLevel(symbol);
    const arrayIndex = tryParseInvariantInt32(match[1]);
    if (arrayIndex === null) symbolArgument('The array index is outside the supported integer range.');
    const offset = arrayOffset<IOffsetInfoType1Dim>(requireClrReference(varType).offsetInfoType, offsetInfoType1DimInterface, 'IOffsetInfoType_1Dim');
    const arrayElementCount = offset.getArrayElementCount(), arrayLowerBounds = offset.getArrayLowerBounds();
    const normalizedIndex = arrayIndex - arrayLowerBounds;
    if (normalizedIndex < 0 || normalizedIndex >= arrayElementCount)
      symbolRange('The array index is outside the PLC declaration bounds.', arrayIndex);
    varInfo = requireClrReference(varInfo);
    varInfo.accessSequence = (varInfo.accessSequence ?? '') + '.' + (normalizedIndex >>> 0).toString(16).toUpperCase();
    varInfo.containsIndexedArray = true;
    if (varType.offsetInfoType!.hasRelation()) varInfo.accessSequence += '.1';
  }
  private calcAccessSeqForMDimArray(symbol: { text: string }, varType: PVartypeListElement, varInfo: VarInfo): void {
    const match = multiDimIndex.exec(requireClrArgument(symbol.text, 'input'));
    if (!match) symbolArgument("Expected a multidimensional array index such as '[1,2]'.");
    this.parseSymbolLevel(symbol);
    const indexTexts = match[1].replaceAll(' ', '').split(',');
    const indexes: number[] = [];
    for (const text of indexTexts) {
      const index = tryParseInvariantInt32(text);
      if (index === null) symbolArgument('An array index is outside the supported integer range.');
      indexes.push(index);
    }
    const offset = arrayOffset<IOffsetInfoTypeMDim>(requireClrReference(varType).offsetInfoType, offsetInfoTypeMDimInterface, 'IOffsetInfoType_MDim');
    const counts = [...requireClrReference(offset.getMdimArrayElementCount())], lower = offset.getMdimArrayLowerBounds();
    const dimCount = counts.filter(value => value > 0).length;
    if (dimCount !== indexes.length) symbolArgument(`The PLC array has ${dimCount} dimensions, but ${indexes.length} indices were supplied.`);
    for (let i = 0; i < dimCount; i++) {
      indexes[i] = (indexes[i] - readClrArrayElement(lower, dimCount - i - 1)) | 0;
      if (indexes[i] < 0 || indexes[i] >= counts[dimCount - i - 1])
        symbolRange('An array index is outside the PLC declaration bounds.');
    }
    if (varType.softdatatype === S.S7COMMP_SOFTDATATYPE_BBOOL) {
      const remainder = counts[0] % 8;
      if (remainder !== 0) counts[0] = (counts[0] + 8 - remainder) >>> 0;
    }
    const dimSize: number[] = []; let g = 1;
    for (let i = 0; i < dimCount - 1; i++) { dimSize[i] = g; g = Math.imul(g, counts[i]) >>> 0; }
    dimSize[dimCount - 1] = g;
    let arrayIndex = 0;
    for (let i = 0; i < dimCount; i++) arrayIndex = (arrayIndex + Math.imul(indexes[i], dimSize[dimCount - i - 1])) | 0;
    varInfo = requireClrReference(varInfo);
    varInfo.accessSequence = (varInfo.accessSequence ?? '') + '.' + (arrayIndex >>> 0).toString(16).toUpperCase();
    varInfo.containsIndexedArray = true;
    if (varType.offsetInfoType!.hasRelation()) varInfo.accessSequence += '.1';
  }
  private async browsePlcTagBySymbol(relationId: number, symbol: { text: string }, info: VarInfo): Promise<PlcTag | null> {
    const object = await this.getTypeInfoByRelId(relationId);
    if (!object) symbolFailure('Could not get type info');
    const name = this.parseSymbolLevel(symbol), index = object.varnameList?.names?.indexOf(name) ?? -1;
    if (index < 0) return null;
    const type = object.vartypeList!.elements![index], offset = type.offsetInfoType!;
    info.accessSequence += '.' + type.lid.toString(16).toUpperCase();
    S7CommPlusProtocolSymbols.addSymbolCrcSegment(info, name, type);
    S7CommPlusProtocolSymbols.accumulateTraceAddressMetadata(info, type);
    const aggregate = S7CommPlusProtocolSymbols.isAggregatePrimitiveArray(type, symbol.text);
    if (offset.is1Dim() && !aggregate) this.calcAccessSeqFor1DimArray(symbol, type, info);
    if (offset.isMDim() && !aggregate) this.calcAccessSeqForMDimArray(symbol, type, info);
    if (offset.hasRelation()) {
      if (!symbol.text && type.softdatatype === S.S7COMMP_SOFTDATATYPE_DTL) return S7CommPlusProtocolSymbols.createResolvedPlcTag(info, type, aggregate);
      if (!symbol.text) return null;
      return this.browsePlcTagBySymbol(arrayOffset<IOffsetInfoTypeRelation>(offset, offsetInfoTypeRelationInterface, 'IOffsetInfoType_Relation').getRelationId(), symbol, info);
    }
    return S7CommPlusProtocolSymbols.createResolvedPlcTag(info, type, aggregate);
  }
  async getPlcTagBySymbol(symbol: string): Promise<PlcTag | null> {
    const info = Object.assign(new VarInfo(), { name: symbol });
    if (this.dbInfoList === null) {
      // C# assigns the out field before any send/decode and retains that list
      // even if acquisition throws. Initialize the native output at that point.
      this.dbInfoList = [];
      const blocks = await this.getListOfDatablocks(this.dbInfoList); this.dbInfoList = blocks.dbInfoList;
      if (blocks.result !== 0) return null;
    }
    const remaining = { text: symbol }, name = this.parseSymbolLevel(remaining);
    const block = this.dbInfoList.find(data => data.dbName === name);
    if (block) {
      info.accessSequence = block.dbBlockRelid.toString(16).toUpperCase();
      return this.browsePlcTagBySymbol(block.dbBlockTiRelid, remaining, info);
    }
    for (const [area, type] of [[Ids.NativeObjects_theMArea_Rid, 0x90030000], [Ids.NativeObjects_theQArea_Rid, 0x90020000],
      [Ids.NativeObjects_theIArea_Rid, 0x90010000], [Ids.NativeObjects_theS7Timers_Rid, 0x90050000], [Ids.NativeObjects_theS7Counters_Rid, 0x90060000]]) {
      remaining.text = symbol; info.accessSequence = area.toString(16).toUpperCase(); info.symbolCrcPath = [];
      const tag = await this.browsePlcTagBySymbol(type, remaining, info); if (tag) return tag;
    }
    return null;
  }
  async browse(expandPrimitiveArrayElements = true): Promise<{ result: number; varInfoList: VarInfo[] }> {
    const vars = new Browser(expandPrimitiveArrayElements);
    const explored = await this.requests.explore(Ids.NativeObjects_thePLCProgram_Rid,
      [Ids.ObjectVariableTypeName, Ids.Block_BlockNumber, Ids.ASObjectES_Comment], 1, 0);
    if (explored.result !== 0) return { result: explored.result, varInfoList: [] };
    const program = explored.response!.objects!.find(object => object.classId === Ids.PLCProgram_Class_Rid);
    if (!program) missingExploreObject();
    const exploreData: BrowseData[] = [];
    for (const object of program.getObjects()) {
      if (object.classId !== Ids.DB_Class_Rid || object.relationId >>> 16 !== 0x8a0e) continue;
      const name = browseValue(object.getAttribute(Ids.ObjectVariableTypeName), ValueWString);
      const data = new BrowseData();
      data.dbBlockRelid = object.relationId;
      data.dbName = name.getValue();
      data.dbNumber = object.relationId & 0xffff;
      exploreData.push(data);
    }
    const readlist = exploreData.filter(data => data.dbNumber > 0)
      .map(data => new ItemAddress(data.dbBlockRelid, Ids.DB_ValueActual, [1]));
    const read = await this.values.readValues(readlist);
    if (read.result !== 0) return { result: read.result, varInfoList: [] };
    for (let index = 0; index < read.values.length; index++) {
      if (index >= read.errors.length || index >= exploreData.length) throw new RangeError('Invalid browse read results');
      if (read.errors[index] !== 0n) continue;
      const rid = browseValue(read.values[index], ValueRID);
      exploreData[index].dbBlockTiRelid = rid.getValue();
    }
    for (const data of exploreData.filter(data => data.dbBlockTiRelid !== 0))
      vars.addBlockNode(NodeType.Root, data.dbName!, data.dbBlockRelid, data.dbBlockTiRelid);
    vars.addBlockNode(NodeType.Root, 'IArea', Ids.NativeObjects_theIArea_Rid, 0x90010000);
    vars.addBlockNode(NodeType.Root, 'QArea', Ids.NativeObjects_theQArea_Rid, 0x90020000);
    vars.addBlockNode(NodeType.Root, 'MArea', Ids.NativeObjects_theMArea_Rid, 0x90030000);
    vars.addBlockNode(NodeType.Root, 'S7Timers', Ids.NativeObjects_theS7Timers_Rid, 0x90050000);
    vars.addBlockNode(NodeType.Root, 'S7Counters', Ids.NativeObjects_theS7Counters_Rid, 0x90060000);
    const types = await this.getTypeInformation(Ids.ObjectOMSTypeInfoContainer);
    if (types.result !== 0) return { result: types.result, varInfoList: [] };
    const container = types.objList.find(object => object.classId === Ids.ClassOMSTypeInfoContainer);
    if (!container) missingExploreObject();
    vars.setTypeInfoContainerObjects(container.getObjects());
    vars.buildTree(); vars.buildFlatList();
    return { result: 0, varInfoList: vars.getVarInfoList()! };
  }
}
