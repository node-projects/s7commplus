import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
import { S7CommPlusProtocolSymbols } from '../dist/internal/protocol-symbols.js';
import { S7CommPlusProtocolBrowser } from '../dist/internal/protocol-browser.js';

function lowerKeys(value) {
  if (typeof value === 'string') return value.replaceAll('\r\n', '\n');
  if (Array.isArray(value)) return value.map(lowerKeys);
  if (value != null && typeof value === 'object') return Object.fromEntries(Object.entries(value)
    .map(([key, item]) => [key[0].toLowerCase() + key.slice(1), lowerKeys(item)]));
  return value;
}
const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_BROWSER_TRAVERSAL_VECTORS
  ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind.startsWith('browserTraversal')).map(lowerKeys);
assert.ok(vectors.length >= 1100, 'Generate the current production C# traversal oracle.');
const S = d.Softdatatype;
function element(datatype, offset) { return Object.assign(new d.PVartypeListElement(), {
  lid: 7, softdatatype: datatype, offsetInfoType: offset, attributeFlags: 0xa83, bitoffsetinfoFlags: 0x59,
}); }
function scalar() { return element(S.S7COMMP_SOFTDATATYPE_DINT, Object.assign(new d.POffsetInfoTypeStd(), {
  optimizedAddress: 4, nonoptimizedAddress: 8,
})); }
function container(id, ...elements) { return Object.assign(new d.PObject(id), {
  vartypeList: Object.assign(new d.PVartypeList(), { elements }),
  varnameList: Object.assign(new d.PVarnameList(), { names: elements.map((_, i) => 'Member' + i) }),
}); }
const factory = new d.Browser(); factory.addBlockNode(d.NodeType.Root, '', 0, 0);
const Node = factory.root.nodes[0].constructor;
function node(type, name, vte, ...childs) { return Object.assign(new Node(), {
  nodeType: type, name, accessId: 0xffffffff, vte, softdatatype: vte?.softdatatype ?? S.S7COMMP_SOFTDATATYPE_DINT, childs,
}); }
function tree(browser) {
  function snapshot(node) { return { ...node, vte: node.vte == null ? null : {
    lID: node.vte.lid, softdatatype: node.vte.softdatatype, attributeFlags: node.vte.attributeFlags,
    bitoffsetinfoFlags: node.vte.bitoffsetinfoFlags, offsetType: node.vte.offsetInfoType?.constructor.name ?? null,
    offset: node.vte.offsetInfoType == null ? null : { ...node.vte.offsetInfoType },
  }, childs: node.childs.map(snapshot) }; }
  return browser.root.nodes.map(snapshot);
}
function info(value) { return { ...value, arrayDimensions: value.arrayDimensions.map(dim => ({
  lowerBound: dim.lowerBound, elementCount: dim.elementCount, upperBound: dim.upperBound,
})) }; }
function error(action) { try { action(); return null; } catch (e) {
  return { type: e.name, message: e.message.replaceAll('\r\n', '\n'), paramName: e.paramName ?? null };
} }
class BrowserTraversalOffset extends d.POffsetInfoType {
  #kind; #log;
  constructor(kind, log) { super(); this.#kind = kind; this.#log = log; }
  get [d.offsetInfoType1DimInterface]() { return true; }
  get [d.offsetInfoTypeMDimInterface]() { return true; }
  get [d.offsetInfoTypeRelationInterface]() { return true; }
  log(name) { this.#log(name); }
  is1Dim() { this.log('is1Dim'); return this.#kind === 'one' || this.#kind === 'oneStruct'; }
  isMDim() { this.log('isMDim'); return this.#kind === 'multi'; }
  hasRelation() { this.log('hasRelation'); return this.#kind === 'relation' || this.#kind === 'oneStruct'; }
  getArrayElementCount() { this.log('getArrayElementCount'); return 2; }
  getArrayLowerBounds() { this.log('getArrayLowerBounds'); return -2; }
  getMdimArrayElementCount() { this.log('getMdimArrayElementCount'); return [2,1,0,0,0,0]; }
  getMdimArrayLowerBounds() { this.log('getMdimArrayLowerBounds'); return [-2,3,0,0,0,0]; }
  getRelationId() { this.log('getRelationId'); return 2; }
}
class BrowserVirtualTraversal extends BrowserTraversalOffset {
  constructor(log) { super('one', log); }
  getArrayElementCount() { this.log('overrideCount'); return 1; }
}
class BrowserHiddenArray1Dim extends d.POffsetInfoTypeArray1Dim {
  #log;
  constructor(log) { super(); this.#log = log; }
  getArrayElementCount() { this.#log('hiddenCount'); return 1; }
  getArrayLowerBounds() { this.#log('hiddenLower'); return -100; }
}
class BrowserRemappedArray1Dim extends BrowserHiddenArray1Dim {
  get [d.offsetInfoType1DimInterface]() { return true; }
}
class BrowserHiddenArrayMDim extends d.POffsetInfoTypeArrayMDim {
  #log;
  constructor(log) { super(); this.#log = log; }
  getArrayElementCount() { this.#log('hiddenCount'); return 1; }
  getArrayLowerBounds() { this.#log('hiddenLower'); return -100; }
  getMdimArrayElementCount() { this.#log('hiddenCounts'); return [1,0,0,0,0,0]; }
  getMdimArrayLowerBounds() { this.#log('hiddenBounds'); return [-100,0,0,0,0,0]; }
}
class BrowserRemappedArrayMDim extends BrowserHiddenArrayMDim {
  get [d.offsetInfoTypeMDimInterface]() { return true; }
}
class BrowserHiddenStruct extends d.POffsetInfoTypeStruct {
  #log;
  constructor(log) { super(); this.#log = log; }
  getRelationId() { this.#log('hiddenRelation'); return 3; }
}
class BrowserRemappedStruct extends BrowserHiddenStruct {
  get [d.offsetInfoTypeRelationInterface]() { return true; }
}
function mutation(v) {
  const trace = [], browser = new d.Browser(v.expand), originalRoots = browser.root.nodes;
  const item = element(v.kind === 'oneStruct' ? S.S7COMMP_SOFTDATATYPE_STRUCT : S.S7COMMP_SOFTDATATYPE_DINT, null);
  const rootObject = container(1, item, scalar()), objects = [rootObject, container(2, scalar())];
  objects[1].addAttribute(d.Ids.TI_TComSize, new d.ValueUDInt(12));
  const originalElements = rootObject.vartypeList.elements, originalNames = rootObject.varnameList.names;
  let rootNode;
  if (v.phase === 'tree') {
    browser.addBlockNode(d.NodeType.Root, 'Root', 0x8a0e0001, 1); rootNode = originalRoots[0];
  } else {
    rootNode = node(d.NodeType.Root, 'Root', null,
      node(d.NodeType.PrimitiveArray, 'Array', item), node(d.NodeType.Var, 'Other', scalar()));
    originalRoots.push(rootNode);
  }
  const originalChildren = rootNode.childs;
  let armed = true, fired = false;
  function onCall(name) {
    trace.push(name);
    if (!armed || name !== v.hook) return;
    armed = false; fired = true;
    if (v.mutation === 'throw') throw Object.assign(new Error('Traversal hook failed.'), { name: 'InvalidOperationException' });
    const list = { objects, elements: originalElements, names: originalNames, roots: originalRoots, children: originalChildren }[v.target];
    const added = v.target === 'objects' ? container(3, scalar()) : v.target === 'elements' ? scalar()
      : v.target === 'names' ? 'Added' : node(d.NodeType.Root, 'Added', null);
    switch (v.mutation) {
      case 'append': list.push(added); if (v.target === 'elements') originalNames.push('Added'); break;
      case 'remove': list.splice(0, 1); break;
      case 'clear': list.splice(0); break;
      case 'replace': list[0] = added; break;
      case 'replaceSame': list[0] = list[0]; break;
      case 'replaceList':
        switch (v.target) {
          case 'objects': browser.setTypeInfoContainerObjects([]); break;
          case 'elements': rootObject.vartypeList.elements = []; break;
          case 'names': rootObject.varnameList.names = []; break;
          case 'roots': browser.root.nodes = []; break;
          default: rootNode.childs = []; break;
        }
        break;
    }
  }
  item.offsetInfoType = new BrowserTraversalOffset(v.kind, onCall);
  browser.setTypeInfoContainerObjects(objects);
  const treeError = v.phase === 'tree' ? error(() => browser.buildTree()) : null;
  const currentTree = tree(browser), flatError = error(() => browser.buildFlatList());
  return { treeError, tree: currentTree, flatError, flat: browser.getVarInfoList()?.map(info) ?? null, trace, fired,
    objectsRetained: objects === browser.objs, elementsRetained: originalElements === rootObject.vartypeList.elements,
    namesRetained: originalNames === rootObject.varnameList.names, rootsRetained: originalRoots === browser.root.nodes,
    childrenRetained: originalChildren === rootNode.childs, objects: browser.objs.map(o => o.relationId),
    elementCount: rootObject.vartypeList.elements.length, names: rootObject.varnameList.names };
}
function inheritance(v) {
  const trace = [], log = name => trace.push(name);
  const type = { hiddenOne: BrowserHiddenArray1Dim, remappedOne: BrowserRemappedArray1Dim,
    hiddenMulti: BrowserHiddenArrayMDim, remappedMulti: BrowserRemappedArrayMDim,
    hiddenRelation: BrowserHiddenStruct, remappedRelation: BrowserRemappedStruct, virtual: BrowserVirtualTraversal }[v.type];
  const offset = new type(log);
  if (offset instanceof d.POffsetInfoTypeArray1Dim) Object.assign(offset, { arrayElementCount: 2, arrayLowerBounds: -2 });
  if (offset instanceof d.POffsetInfoTypeArrayMDim) Object.assign(offset, { arrayElementCount: 2,
    mdimArrayElementCount: [2,1,0,0,0,0], mdimArrayLowerBounds: [-2,3,0,0,0,0] });
  if (offset instanceof d.POffsetInfoTypeStruct) offset.relationId = 2;
  const item = element(S.S7COMMP_SOFTDATATYPE_DINT, offset);
  let accessIds = null;
  const accessIdError = error(() => { accessIds = S7CommPlusProtocolSymbols.getAggregateArrayElementAccessIds(item); });
  const symbol = { text: v.type.includes('Multi') ? '[3,-2]' : '[-2]' }, varInfo = Object.assign(new d.VarInfo(), { accessSequence: '8A0E0001.2' });
  const protocol = new S7CommPlusProtocolBrowser({}, {});
  const calculateError = error(() => protocol[v.type.includes('Multi') ? 'calcAccessSeqForMDimArray' : 'calcAccessSeqFor1DimArray'](symbol, item, varInfo));
  const browser = new d.Browser(v.expand);
  browser.setTypeInfoContainerObjects([container(1, item), container(2, scalar()),
    container(3, element(S.S7COMMP_SOFTDATATYPE_BOOL, new d.POffsetInfoTypeStd()))]);
  browser.addBlockNode(d.NodeType.Root, 'Root', 0x8a0e0001, 1);
  const treeError = error(() => browser.buildTree()), currentTree = tree(browser), flatError = error(() => browser.buildFlatList());
  return { accessIds, accessIdError, calculateError, symbol: symbol.text, accessSequence: varInfo.accessSequence,
    indexed: varInfo.containsIndexedArray, treeError, tree: currentTree, flatError, flat: browser.getVarInfoList()?.map(info) ?? null, trace };
}
test('browser traversal retains C# iterator invalidation, captured lists, mutation order and partial state', () => {
  const cases = vectors.filter(v => v.kind === 'browserTraversal');
  assert.ok(cases.length >= 1100);
  for (const vector of cases) assert.deepEqual(JSON.parse(JSON.stringify(mutation(vector.recipe))), vector.expected, vector.input);
});
test('browser interface dispatch retains C# inherited, remapped and virtual implementations', () => {
  const cases = vectors.filter(v => v.kind === 'browserTraversalInheritance');
  assert.equal(cases.length, 14);
  for (const vector of cases) assert.deepEqual(JSON.parse(JSON.stringify(inheritance(vector.recipe))), vector.expected, vector.input);
});
