import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
import { S7CommPlusProtocolBrowser } from '../dist/internal/protocol-browser.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'browser');
test('browse data classes preserve C# initialization and mutable collection ownership', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'browseData');
  assert.equal(cases.length, 2);
  for (const vector of cases) {
    const data = new d.BrowseData(), other = new d.BrowseData(), entry = new d.BrowseEntry();
    if (vector.populated) {
      const { variableCount, ...fields } = vector.data;
      Object.assign(data, fields);
      Object.assign(entry, vector.entry);
      data.variables.push(entry);
    }
    assert.deepEqual({ dbName: data.dbName, dbNumber: data.dbNumber, dbBlockRelid: data.dbBlockRelid,
      dbBlockTiRelid: data.dbBlockTiRelid, variableCount: data.variables.length }, vector.data);
    assert.deepEqual({ ...entry }, vector.entry);
    assert.equal(data.variables !== other.variables, vector.independentVariables);
    assert.equal(vector.populated && data.variables[0] === entry, vector.retainsEntry);
  }
});
function metadata(vector) {
  const container = new d.PObject(0, d.Ids.ClassOMSTypeInfoContainer);
  for (const source of vector.objects) {
    const object = new d.PObject(source.relationId);
    object.addAttribute(d.Ids.TI_TComSize, new d.ValueUDInt(source.size));
    object.varnameList = Object.assign(new d.PVarnameList(), { names: source.names });
    object.vartypeList = Object.assign(new d.PVartypeList(), { elements: source.elements.map(e => Object.assign(new d.PVartypeListElement(), {
      lid: e.lid, softdatatype: e.softdatatype, attributeFlags: e.attributeFlags, bitoffsetinfoFlags: e.bitoffsetinfoFlags,
      offsetInfoType: Object.assign(new d[e.offsetType](), e.offset),
    })) });
    container.addObject(object);
  }
  return container;
}
function program() {
  const root = new d.PObject(0, d.Ids.PLCProgram_Class_Rid);
  for (const [id, name] of [[0x8a0e0001, 'DB測試'], [0x8a0e0002, 'LoadOnly'], [0x12340003, 'OtherArea']]) {
    const block = new d.PObject(id, d.Ids.DB_Class_Rid);
    block.addAttribute(d.Ids.ObjectVariableTypeName, new d.ValueWString(name)); root.addObject(block);
  }
  return root;
}
test('protocol browse acquires instance type IDs, skips item errors and builds C# variable lists in both array modes', async () => {
  assert.ok(vectors.length >= 275);
  for (const vector of vectors) {
    const calls = [];
    const browser = new S7CommPlusProtocolBrowser({}, { async readValues(addresses) {
      calls.push('read');
      assert.deepEqual(addresses.map(a => [a.accessArea, a.accessSubArea, a.copyLocalIds()]),
        [[0x8a0e0001, d.Ids.DB_ValueActual, [1]], [0x8a0e0002, d.Ids.DB_ValueActual, [1]]]);
      return { result: 0, values: [new d.ValueRID(1), null], errors: [0n, 10n] };
    } });
    browser.requests.explore = async (id, attributes, children, parents) => {
      assert.equal(children, 1); assert.equal(parents, 0); calls.push(id);
      if (id === d.Ids.NativeObjects_thePLCProgram_Rid) {
        assert.deepEqual(attributes, [d.Ids.ObjectVariableTypeName, d.Ids.Block_BlockNumber, d.Ids.ASObjectES_Comment]);
        return { result: 0, response: { objects: [program()], returnValue: 0n } };
      }
      assert.equal(id, d.Ids.ObjectOMSTypeInfoContainer); assert.equal(attributes, null);
      return { result: 0, response: { objects: [metadata(vector)] } };
    };
    const result = await browser.browse(vector.expand);
    assert.equal(result.result, 0);
    assert.deepEqual(result.varInfoList.map(v => v.name), vector.expected.map(v => v.Name), vector.input);
    assert.deepEqual(result.varInfoList.map(v => v.accessSequence), vector.expected.map(v => v.AccessSequence), vector.input);
    assert.deepEqual(calls, [d.Ids.NativeObjects_thePLCProgram_Rid, 'read', d.Ids.ObjectOMSTypeInfoContainer]);
  }
});
test('protocol browse propagates each acquisition failure without returning partial symbols', async () => {
  for (const failedStage of [0, 1, 2]) {
    let stage = 0;
    const browser = new S7CommPlusProtocolBrowser({}, { async readValues() {
      assert.equal(stage++, 1);
      return { result: failedStage === 1 ? 77 : 0, values: [new d.ValueRID(1), null], errors: [0n, 1n] };
    } });
    browser.requests.explore = async () => ({ result: stage++ === failedStage ? 77 : 0, response: { objects: [program()], returnValue: 0n } });
    assert.deepEqual(await browser.browse(), { result: 77, varInfoList: [] });
    assert.equal(stage, failedStage + 1);
  }
});
