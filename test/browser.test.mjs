import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

function lowerKeys(value) {
  if (Array.isArray(value)) return value.map(lowerKeys);
  if (value !== null && typeof value === 'object') return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k[0].toLowerCase() + k.slice(1), lowerKeys(v)]));
  return value;
}
function loadObjects(vector) {
  return vector.objects.map(source => {
    const object = new driver.PObject(source.relationId);
    object.addAttribute(driver.Ids.TI_TComSize, new driver.ValueUDInt(source.size));
    object.varnameList = Object.assign(new driver.PVarnameList(), { names: source.names });
    object.vartypeList = new driver.PVartypeList();
    object.vartypeList.elements = source.elements.map(e => Object.assign(new driver.PVartypeListElement(), {
      lid: e.lid, softdatatype: e.softdatatype, attributeFlags: e.attributeFlags, bitoffsetinfoFlags: e.bitoffsetinfoFlags,
      offsetInfoType: Object.assign(new driver[e.offsetType](), e.offset),
    }));
    return object;
  });
}
test('browser agrees with C# for all datatypes, arrays, structures, permissions and CRC paths', () => {
  const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_SYMBOL_HELPER_BEHAVIOR_VECTORS ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'browser');
  assert.ok(vectors.length >= 275);
  assert.equal(vectors.filter(v => v.input.startsWith('deep-relations-')).length, 28);
  for (const vector of vectors) {
    const browser = new driver.Browser(vector.expand);
    browser.setTypeInfoContainerObjects(loadObjects(vector));
    browser.addBlockNode(driver.NodeType.Root, 'DB測試', 0x8a0e0001, 1);
    browser.buildTree(); browser.buildFlatList();
    const actual = browser.getVarInfoList().map(info => ({ ...info, arrayDimensions: info.arrayDimensions.map(d => ({
      lowerBound: d.lowerBound, elementCount: d.elementCount, upperBound: d.upperBound,
    })) }));
    assert.deepEqual(JSON.parse(JSON.stringify(actual)), lowerKeys(vector.expected), vector.input + ' expanded=' + vector.expand);
  }
});
test('array dimensions retain unsigned counts without signed overflow', () => {
  assert.equal(new driver.S7CommPlusArrayDimension(2147483647, 0xffffffff).upperBound, 6442450941);
  assert.throws(() => new driver.S7CommPlusArrayDimension(0, 0), RangeError);
});
test('browser rejects recursive type metadata instead of overflowing the stack', () => {
  const object = new driver.PObject(1);
  object.varnameList = Object.assign(new driver.PVarnameList(), { names: ['Cycle'] });
  object.vartypeList = Object.assign(new driver.PVartypeList(), { elements: [Object.assign(new driver.PVartypeListElement(), {
    offsetInfoType: Object.assign(new driver.POffsetInfoTypeStruct(), { relationId: 1 }),
  })] });
  const browser = new driver.Browser();
  browser.setTypeInfoContainerObjects([object]);
  browser.addBlockNode(driver.NodeType.Root, 'DB', 1, 1);
  assert.throws(() => browser.buildTree(), /Cyclic/);
});
