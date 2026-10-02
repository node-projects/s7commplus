import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

function lowerKeys(value) {
  if (Array.isArray(value)) return value.map(lowerKeys);
  if (value != null && typeof value === 'object') return Object.fromEntries(Object.entries(value)
    .map(([key, item]) => [key[0].toLowerCase() + key.slice(1), lowerKeys(item)]));
  return value;
}
const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_BROWSER_BEHAVIOR_VECTORS
  ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'browserBehavior').map(lowerKeys);
assert.ok(vectors.length >= 580, 'Generate the current C# browser behavior oracle.');

class BrowserOffsetFlags extends driver.POffsetInfoType {
  one = false; multi = false; relation = false;
  is1Dim() { return this.one; }
  isMDim() { return this.multi; }
  hasRelation() { return this.relation; }
}
function element(source) {
  return source == null ? null : Object.assign(new driver.PVartypeListElement(), {
    lid: source.lID, softdatatype: source.softdatatype, attributeFlags: source.attributeFlags,
    bitoffsetinfoFlags: source.bitoffsetinfoFlags,
    offsetInfoType: source.offsetType == null ? null : Object.assign(new (source.offsetType === 'BrowserOffsetFlags'
      ? BrowserOffsetFlags : driver[source.offsetType])(), source.offset),
  });
}
function object(source) {
  if (source == null) return null;
  const result = new driver.PObject(source.relationId);
  result.varnameList = source.names == null ? null : Object.assign(new driver.PVarnameList(), { names: source.names.names });
  result.vartypeList = source.elements == null ? null : Object.assign(new driver.PVartypeList(), {
    elements: source.elements.elements?.map(element) ?? null,
  });
  for (const attr of source.attributes) result.addAttribute(attr.key, attr.type == null ? null : new driver[attr.type](attr.value));
  return result;
}
function elementSnapshot(vte) {
  if (vte == null) return null;
  return { lID: vte.lid, softdatatype: vte.softdatatype, attributeFlags: vte.attributeFlags,
    bitoffsetinfoFlags: vte.bitoffsetinfoFlags, offsetType: vte.offsetInfoType?.constructor.name ?? null,
    offset: vte.offsetInfoType == null ? null : { ...vte.offsetInfoType } };
}
function nodeSnapshot(node) {
  if (node == null) return null;
  return { ...node, vte: elementSnapshot(node.vte), childs: node.childs?.map(nodeSnapshot) ?? null };
}
function infoSnapshot(info) {
  return { ...info, arrayDimensions: info.arrayDimensions?.map(d => ({
    lowerBound: d.lowerBound, elementCount: d.elementCount, upperBound: d.upperBound,
  })) ?? null };
}
function error(action) {
  try { action(); return null; }
  catch (e) { return { type: e.name, message: e.message, paramName: e.paramName ?? null }; }
}
function hydrateRoots(browser, roots) {
  browser.addBlockNode(driver.NodeType.Root, null, 0, 0);
  const Node = browser.root.nodes[0].constructor;
  function hydrate(source) {
    return source == null ? null : Object.assign(new Node(), source, {
      vte: element(source.vte), childs: source.childs?.map(hydrate) ?? null,
    });
  }
  browser.root.nodes = roots.map(hydrate);
}
function path(source) {
  return source?.map(p => p.memberName === null ? Object.assign(driver.SymbolCrcPathSegment.member('', 0), p) : p.isArray
    ? driver.SymbolCrcPathSegment.array(p.memberName, p.elementSoftdatatype, p.lowerBound)
    : driver.SymbolCrcPathSegment.member(p.memberName, p.softdatatype)) ?? null;
}
function run(recipe) {
  const browser = new driver.Browser(recipe.expand);
  switch (recipe.mode) {
    case 'defaults': {
      browser.addBlockNode(driver.NodeType.Root, null, 0, 0);
      return { info: infoSnapshot(new driver.VarInfo()),
        sharedEmptyDimensions: new driver.VarInfo().arrayDimensions === new driver.VarInfo().arrayDimensions,
        initiallyNull: browser.getVarInfoList() === null,
        rootDefaultNull: new browser.root.constructor().nodes === null,
        node: nodeSnapshot(new browser.root.nodes[0].constructor()),
      };
    }
    case 'size': {
      let result = null;
      const caught = error(() => { result = browser.getSizeOfDatatype(element(recipe.element)); });
      return { result, error: caught };
    }
    case 'flat': {
      hydrateRoots(browser, recipe.roots);
      const caught = error(() => browser.buildFlatList());
      return { error: caught, flat: browser.getVarInfoList()?.map(infoSnapshot) ?? null };
    }
    case 'replace': {
      hydrateRoots(browser, [recipe.node]);
      const original = path(recipe.path);
      let result = null;
      const caught = error(() => { result = driver.Browser.replaceLastCrcSegmentWithArray(browser.root.nodes[0], original); });
      return { error: caught, result, originalPath: original, detached: result != null && result !== original,
        retainedEarlierValue: result != null && result.length > 1 && JSON.stringify(result[0]) === JSON.stringify(original[0]) };
    }
    case 'directFlat': {
      if (recipe.initialized) browser.buildFlatList();
      hydrateRoots(browser, [recipe.node]);
      const original = path(recipe.path);
      const caught = error(() => browser.addFlatSubnodes(browser.root.nodes[0], null, null,
        0xffffffff, 0xffffffff, original, false, false, true));
      return { error: caught, flat: browser.getVarInfoList()?.map(infoSnapshot) ?? null, originalPath: original };
    }
    case 'tree': {
      const objects = recipe.objects?.map(object) ?? null;
      browser.setTypeInfoContainerObjects(objects);
      hydrateRoots(browser, recipe.roots);
      const initiallyNull = browser.getVarInfoList() === null;
      const treeErrors = Array.from({ length: recipe.builds }, () => error(() => browser.buildTree()));
      const tree = browser.root.nodes.map(nodeSnapshot);
      const flatError = error(() => browser.buildFlatList());
      const list = browser.getVarInfoList(), flat = list?.map(infoSnapshot) ?? null;
      const repeatFlatError = error(() => browser.buildFlatList());
      return { initiallyNull, retainedObjects: browser.objs === objects, treeErrors, tree, flatError, flat,
        repeatFlatError, replacedFlatList: list !== browser.getVarInfoList(),
        repeatFlat: browser.getVarInfoList()?.map(infoSnapshot) ?? null };
    }
    default: throw new Error('Unknown browser fixture ' + recipe.mode);
  }
}
for (const mode of ['defaults', 'size', 'flat', 'tree', 'replace', 'directFlat']) {
  test(`browser ${mode} preserves C# results, failure diagnostics and partial state`, () => {
    const cases = vectors.filter(v => v.recipe.mode === mode);
    assert.ok(cases.length > 0);
    for (const vector of cases) assert.deepEqual(JSON.parse(JSON.stringify(run(vector.recipe))), vector.expected, vector.input);
  });
}
