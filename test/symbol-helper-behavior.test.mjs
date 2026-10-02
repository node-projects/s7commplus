import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
import { S7CommPlusProtocolSymbols as Symbols } from '../dist/internal/protocol-symbols.js';
import { S7CommPlusProtocolSession as Session } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusProtocolBrowser } from '../dist/internal/protocol-browser.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';
import { SymbolCatalog } from '../dist/internal/symbol-catalog.js';

const cases = JSON.parse(readFileSync(process.env.S7COMMPLUS_SYMBOL_HELPER_BEHAVIOR_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)))
  .filter(v => v.kind.startsWith('symbolHelper'));
const fault = error => ({ type: error.name, message: error.message.replaceAll('\r\n', '\n'), parameter: error.paramName ?? null, actual: error.actualValue ?? null });
function call(action) {
  try { return { value: action() ?? null, error: null }; }
  catch (error) { return { value: null, error: fault(error) }; }
}
class FlagsOnly extends d.POffsetInfoType { hasRelation() { return false; } is1Dim() { return true; } isMDim() { return false; } }
class OneFlagsOff extends d.POffsetInfoType {
  [d.offsetInfoType1DimInterface] = true;
  hasRelation() { return false; } is1Dim() { return false; } isMDim() { return false; }
  getArrayLowerBounds() { return -2; } getArrayElementCount() { return 3; }
}
class MultiFlagsOff extends d.POffsetInfoType {
  [d.offsetInfoTypeMDimInterface] = true;
  hasRelation() { return false; } is1Dim() { return false; } isMDim() { return false; }
  getArrayLowerBounds() { return -2; } getArrayElementCount() { return 6; }
  getMdimArrayLowerBounds() { return [-2, 5]; } getMdimArrayElementCount() { return [3, 2]; }
}
class Both extends OneFlagsOff {
  [d.offsetInfoTypeMDimInterface] = true;
  getMdimArrayLowerBounds() { return [-2, 5]; } getMdimArrayElementCount() { return [3, 2]; }
}
function typeInfo(shape, datatype) {
  if (shape === 'null') return null;
  let offset;
  if (shape === 'nullOffset') offset = null;
  else if (shape === 'std') offset = new d.POffsetInfoTypeStd();
  else if (shape === 'flagsOnly') offset = new FlagsOnly();
  else if (shape === 'oneFlagsOff') offset = new OneFlagsOff();
  else if (shape === 'multiFlagsOff') offset = new MultiFlagsOff();
  else if (shape === 'both') offset = new Both();
  else if (shape === 'one' || shape === 'bigOne' || shape === 'structOne') offset = Object.assign(new (shape === 'structOne' ? d.POffsetInfoTypeStruct1Dim : d.POffsetInfoTypeArray1Dim)(),
    { arrayElementCount: shape === 'bigOne' ? 0x80000000 : 3, arrayLowerBounds: shape === 'bigOne' ? 0 : -2 });
  else offset = Object.assign(new (shape === 'structMulti' ? d.POffsetInfoTypeStructMDim : shape === 'fb' ? d.POffsetInfoTypeFbArray : d.POffsetInfoTypeArrayMDim)(),
    { arrayElementCount: shape === 'bigTotal' ? 0x80000000 : 6, mdimArrayElementCount: shape === 'nullCounts' ? null : shape === 'emptyCounts' ? []
      : shape === 'strideOverflow' ? [65536, 65536, 1] : ['structMulti', 'fb', 'nullLower', 'shortLower'].includes(shape) ? [3, 2] : [3, 2, 0, 9],
      mdimArrayLowerBounds: shape === 'nullLower' ? null : shape === 'shortLower' ? [] : Array(6).fill(0) });
  return Object.assign(new d.PVartypeListElement(), { offsetInfoType: offset, softdatatype: datatype });
}
function info(shape, datatype) {
  if (shape === 'null') return null;
  const result = Object.assign(new d.VarInfo(), { name: shape === 'nullName' ? null : shape === 'blankName' ? '\u0085' : shape === 'bomName' ? '\ufeff' : 'DB.Values',
    accessSequence: shape === 'nullAccess' ? null : shape === 'blankAccess' ? '\u0085' : shape === 'invalidAccess' ? '8A0E0001.X' : '8A0E0001.2',
    softdatatype: datatype, symbolCrc: 123, containsIndexedArray: shape === 'indexed', arrayElementCount: shape === 'largeTotal' ? 0x80000000 : shape === 'zero' ? 0 : 6,
    arrayDimensions: [new d.S7CommPlusArrayDimension(-2, 2), new d.S7CommPlusArrayDimension(5, 3)],
    symbolCrcPath: shape === 'nullPath' ? null : shape === 'emptyPath' ? [] : [d.SymbolCrcPathSegment.member('Values', datatype)] });
  if (shape === 'nullDimensions') result.arrayDimensions = null;
  if (shape === 'emptyDimensions') result.arrayDimensions = [];
  if (shape === 'nullDimension') result.arrayDimensions = [null, new d.S7CommPlusArrayDimension(0, 2)];
  if (shape === 'strideOverflow') result.arrayDimensions = [new d.S7CommPlusArrayDimension(0, 1), new d.S7CommPlusArrayDimension(0, 65536), new d.S7CommPlusArrayDimension(0, 65536)];
  return result;
}
const state = info => info === null ? null : { crc: info.symbolCrc, path: info.symbolCrcPath?.map(segment => ({ name: segment.memberName, datatype: segment.softdatatype,
  array: segment.isArray, elementDatatype: segment.elementSoftdatatype, lower: segment.lowerBound })) ?? null };
const tag = tag => tag === null ? null : { type: tag.constructor.name, name: tag.name, address: tag.address.getAccessString(), crc: tag.address.symbolCrc,
  elements: tag.aggregateElements.map(element => ({ name: element.name, address: element.address.getAccessString(), crc: element.address.symbolCrc })) };
const dint = d.Softdatatype.S7COMMP_SOFTDATATYPE_DINT;

test('symbol array predicates and nominal interface dispatch match actual C# independently of dimension flags', () => {
  const vectors = cases.filter(v => ['symbolHelperPredicate', 'symbolHelperIds'].includes(v.kind)); assert.equal(vectors.length, 102);
  for (const Helper of [Symbols, Session]) for (const v of vectors) assert.deepEqual(call(() => v.kind === 'symbolHelperPredicate'
    ? Helper.isAggregatePrimitiveArray(typeInfo(v.shape, dint), v.text) : Helper.getAggregateArrayElementAccessIds(typeInfo(v.shape, v.datatype))), v.result, JSON.stringify(v));
});
test('public and private resolved-tag overloads retain C# validation, descriptor expansion and partial CRC state', () => {
  const vectors = cases.filter(v => ['symbolHelperPublicTag', 'symbolHelperPrivateTag'].includes(v.kind)); assert.equal(vectors.length, 164);
  for (const v of vectors) {
    const variable = info(v.shape, v.datatype ?? dint);
    assert.deepEqual(call(() => tag(v.kind === 'symbolHelperPublicTag' ? Symbols.createResolvedPlcTag(variable)
      : Symbols.createResolvedPlcTag(variable, typeInfo(v.typeShape, dint), v.aggregate))), v.result, JSON.stringify(v));
    assert.deepEqual(state(variable), v.state, JSON.stringify(v));
  }
});
test('retained browse dimensions and recursive array IDs match C# errors and partial output', () => {
  const vectors = cases.filter(v => v.kind === 'symbolHelperInfoIds'); assert.equal(vectors.length, 68);
  for (const v of vectors) {
    const variable = info(v.shape, v.datatype);
    assert.deepEqual(call(() => Symbols.getAggregateArrayElementAccessIdsFromVarInfo(variable)), v.result, JSON.stringify(v));
    assert.deepEqual(state(variable), v.state, JSON.stringify(v));
  }
  const recursive = cases.filter(v => v.kind === 'symbolHelperRecursive'); assert.equal(recursive.length, 32);
  for (const v of recursive) {
    const output = v.nullField === 'output' ? null : [];
    assert.deepEqual(call(() => Symbols.addAggregateArrayAccessIds(v.nullField === 'counts' ? null : [2, 2],
      v.nullField === 'strides' ? null : [1, v.overflow ? 0xffffffff : 2], v.dimension, 1, output)), v.result, JSON.stringify(v));
    assert.deepEqual(output, v.output, JSON.stringify(v));
  }
});
test('symbol CRC helpers initialize retained paths at the same C# step and preserve partial state', () => {
  const vectors = cases.filter(v => v.kind === 'symbolHelperCrc'); assert.equal(vectors.length, 192);
  for (const v of vectors) {
    const variable = info(v.shape, dint);
    assert.deepEqual(call(() => Symbols.addSymbolCrcSegment(variable, v.level, typeInfo(v.typeShape, dint))), v.result, JSON.stringify(v));
    assert.deepEqual(state(variable), v.state, JSON.stringify(v));
  }
});
test('aggregate addresses and indexed element helpers preserve exact C# errors, short circuits and unsigned bounds', () => {
  const addresses = cases.filter(v => v.kind === 'symbolHelperAddress'); assert.equal(addresses.length, 28);
  for (const Helper of [Symbols, Session]) for (const v of addresses) assert.deepEqual(call(() => {
    const value = Helper.createAggregateArrayElementAddress(v.text, v.id, v.relation); return { address: value.getAccessString(), crc: value.symbolCrc };
  }), v.result, JSON.stringify(v));
  const indexed = cases.filter(v => v.kind === 'symbolHelperIndexed'); assert.equal(indexed.length, 102);
  for (const Helper of [Symbols, Session]) for (const v of indexed) {
    const variable = info(v.shape, dint);
    assert.deepEqual(call(() => { const value = Helper.tryCreateResolvedPrimitiveArrayElement(variable, 'DB.Values[index]', v.indices); return { resolved: value.resolved, tag: tag(value.tag) }; }), v.result, JSON.stringify(v));
    assert.deepEqual(state(variable), v.state, JSON.stringify(v));
  }
});
test('live array methods match C# named errors, nominal casts, null dereferences and reference mutation order', () => {
  const vectors = cases.filter(v => v.kind === 'symbolHelperLiveArray'); assert.equal(vectors.length, 198);
  for (const v of vectors) {
    const variable = info(v.shape, dint), symbol = { text: v.symbol }, browser = new S7CommPlusProtocolBrowser({}, {});
    assert.deepEqual(call(() => browser[v.multi ? 'calcAccessSeqForMDimArray' : 'calcAccessSeqFor1DimArray'](symbol, typeInfo(v.typeShape, dint), variable)), v.result, JSON.stringify(v));
    assert.equal(symbol.text, v.remaining, JSON.stringify(v));
    assert.equal(variable?.accessSequence ?? null, v.access, JSON.stringify(v));
    assert.equal(variable?.containsIndexedArray ?? null, v.indexed, JSON.stringify(v));
  }
});
test('GetTagBySymbolAsync retains C# argument/overflow/typed classifications, exception identity and communication state', async () => {
  const vectors = cases.filter(v => v.kind === 'symbolHelperClient'); assert.equal(vectors.length, 10);
  for (const v of vectors) {
    const client = new d.S7CommPlusClient({ address: 'plc', port: 12345 }); mockConnectedSession(client);
    const sourceCause = v.details?.cause;
    const injected = v.mode === 'typed' ? new d.S7CommPlusConnectionException('GetTagBySymbol', 'plc:12345', d.S7Consts.errTCPDataReceive, true, 'typed failure')
      : sourceCause ? Object.assign(new (v.mode === 'overflow' || v.mode === 'range' ? RangeError : TypeError)(sourceCause.message),
        { name: sourceCause.type, paramName: sourceCause.parameter, actualValue: sourceCause.actual }) : null;
    client.protocolSession.getPlcTagBySymbol = async () => {
      if (injected) throw injected;
      return v.mode === 'missing' ? null : new d.PlcTagDInt('Resolved', new d.ItemAddress('8A0E0001.2'), dint);
    };
    let errors = 0, caught = null, value = null; client.on('communicationError', () => { errors++; });
    try { value = tag(await client.getTagBySymbolAsync(v.symbol)); } catch (error) { caught = error; }
    assert.deepEqual({ value, error: caught === null ? null : fault(caught) }, v.result, v.mode);
    assert.deepEqual(caught instanceof d.S7CommPlusException ? { operation: caught.operation, code: caught.errorCode, transient: caught.isTransient,
      cause: caught.cause == null ? null : fault(caught.cause) } : null, v.details, v.mode);
    assert.equal(caught === injected && injected !== null, v.original, v.mode);
    assert.equal(caught?.cause === injected && injected !== null, v.originalCause, v.mode);
    assert.equal(d.S7CommPlusConnectionState[client.state], v.state, v.mode);
    assert.equal(errors, v.errors, v.mode); client.close();
  }
  const guards = cases.filter(v => v.kind === 'symbolHelperClientGuard'); assert.equal(guards.length, 6);
  for (const v of guards) {
    const client = new d.S7CommPlusClient({ address: 'plc', port: 12345 }); mockConnectedSession(client);
    client.protocolSession.getPlcTagBySymbol = async () => new d.PlcTagDInt('Resolved', new d.ItemAddress('8A0E0001.2'), dint);
    let value = null, error = null;
    try { value = tag(await client.getTagBySymbolAsync(v.symbol)); } catch (caught) { error = fault(caught); }
    assert.deepEqual({ value, error }, v.result, JSON.stringify(v)); client.close();
  }
});
test('browser metadata helpers retain C# interface dispatch, dimension order and collection shape', () => {
  const lower = cases.filter(v => v.kind === 'symbolHelperBrowserLower'); assert.equal(lower.length, 17);
  for (const v of lower) assert.deepEqual(call(() => d.Browser.getArrayLowerBound(typeInfo(v.typeShape, dint)?.offsetInfoType)), v.result, JSON.stringify(v));
  const metadata = cases.filter(v => v.kind === 'symbolHelperBrowserMetadata'); assert.equal(metadata.length, 102);
  for (const v of metadata) {
    const node = v.nodeShape === 'null' ? null : { nodeType: v.nodeShape === 'primitive' ? d.NodeType.PrimitiveArray : d.NodeType.Var, vte: typeInfo(v.typeShape, dint) };
    assert.deepEqual(call(() => {
      if (v.operation === 'count') return d.Browser.getArrayElementCount(node);
      const dimensions = d.Browser.getArrayDimensions(node);
      return { dimensions: dimensions.map(dimension => ({ lower: dimension.lowerBound, count: dimension.elementCount })), fixedSize: !Object.getOwnPropertyDescriptor(dimensions, 'length').writable };
    }), v.result, JSON.stringify(v));
  }
});
test('symbol level parsing matches complete C# diagnostics and retained reference state', () => {
  const vectors = cases.filter(v => v.kind === 'symbolHelperParse'); assert.equal(vectors.length, 15);
  for (const v of vectors) {
    const symbol = { text: v.symbol }, browser = new S7CommPlusProtocolBrowser({}, {});
    assert.deepEqual(call(() => browser.parseSymbolLevel(symbol)), v.result, JSON.stringify(v));
    assert.equal(symbol.text, v.remaining, JSON.stringify(v));
  }
});
test('bulk catalog helpers retain C# missing/null distinctions, duplicate insertion and aggregate short circuits', () => {
  const resolve = cases.filter(v => v.kind === 'symbolHelperCatalogResolve'); assert.equal(resolve.length, 55);
  const aggregate = cases.filter(v => v.kind === 'symbolHelperCatalogAggregate'); assert.equal(aggregate.length, 40);
  function catalog(shape) {
    return shape === 'null' ? null : shape === 'empty' ? new Map() : new Map([['Scalar', shape === 'nullValue' ? null : info('basic', shape === 'unsupported' ? 0xffffffff : dint)]]);
  }
  for (const v of resolve) assert.deepEqual(call(() => [...SymbolCatalog.resolveTagsBySymbols(catalog(v.shape), v.symbols)].map(([key, value]) => ({ key, tag: tag(value) }))), v.result, JSON.stringify(v));
  for (const v of aggregate) assert.deepEqual(call(() => {
    const result = SymbolCatalog.tryResolveAggregateArrayElement(catalog(v.shape), v.symbol); return { resolved: result !== null, tag: tag(result) };
  }), v.result, JSON.stringify(v));
});
