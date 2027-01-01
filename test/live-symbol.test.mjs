import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
import { S7CommPlusProtocolBrowser } from '../dist/internal/protocol-browser.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
function typeInfo(id) {
  const object = new d.PObject(id);
  object.varnameList = Object.assign(new d.PVarnameList(), { names: id === 2 ? ['Value'] : ['Scalar.Dot', 'Array', 'Bits', 'Nested'] });
  const member = (lid, datatype, offset) => Object.assign(new d.PVartypeListElement(), { lid, softdatatype: datatype, offsetInfoType: offset });
  const dint = d.Softdatatype.S7COMMP_SOFTDATATYPE_DINT;
  object.vartypeList = Object.assign(new d.PVartypeList(), { elements: id === 2 ? [member(7, dint, new d.POffsetInfoTypeStd())] : [
    member(1, dint, new d.POffsetInfoTypeStd()),
    member(2, dint, Object.assign(new d.POffsetInfoTypeArray1Dim(), { arrayLowerBounds: -2, arrayElementCount: 4 })),
    member(3, d.Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL, Object.assign(new d.POffsetInfoTypeArrayMDim(), {
      arrayElementCount: 10, mdimArrayElementCount: [5, 2, 0, 0, 0, 0], mdimArrayLowerBounds: [5, -2, 0, 0, 0, 0] })),
    member(4, 0, Object.assign(new d.POffsetInfoTypeStruct(), { relationId: 2 })),
  ] });
  return object;
}

test('missing variable-name collections return an unresolved live symbol', async () => {
  for (const missingList of [false, true]) {
    const browser = new S7CommPlusProtocolBrowser({}, {});
    browser.dbInfoList = [{ dbName: 'DB', dbNumber: 1, dbBlockRelid: 0x8a0e0001, dbBlockTiRelid: 1 }];
    const object = typeInfo(1);
    if (missingList) object.varnameList = null;
    else object.varnameList.names = null;
    browser.typeInfoList = [object];
    assert.equal(await browser.getPlcTagBySymbol('DB.Anything'), null);
  }
});

test('native session owns symbol caches and reacquires metadata after every cleanup path', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  const browser = session.browser; assert.equal(session.browser, browser);
  let blocks = 0, types = 0, reads = 0;
  session.readValues = async () => { reads++; return { result: 0, values: [new d.ValueRID(1)], errors: [0n] }; };
  browser.requests.sendExplore = async request => {
    blocks++;
    if (request.filterData.getStructElement(d.Ids.FilterValue).getValue() === d.Ids.TechnologyObjectDB_Class_Rid)
      return { result: 0, response: { returnValue: 0n, objects: [] } };
    const block = new d.PObject(0x8a0e0001, d.Ids.DB_Class_Rid);
    block.addAttribute(d.Ids.ObjectVariableTypeName, new d.ValueWString('DB.Dot'));
    return { result: 0, response: { objects: [block] } };
  };
  browser.requests.explore = async id => { types++; return { result: 0, response: { objects: [typeInfo(id)] } }; };
  const cleanup = [() => session.closeTransport(), () => session.tryDisconnect(), () => session.disconnectTransport(), () => session.resetServices()];
  for (let run = 0; run < cleanup.length; run++) {
    for (let lookup = 0; lookup < 2; lookup++)
      assert.equal((await session.getPlcTagBySymbol('"DB.Dot".Nested.Value')).address.getAccessString(), '8A0E0001.4.7');
    assert.deepEqual([blocks, reads, types], [(run + 1) * 2, run + 1, (run + 1) * 2]);
    await cleanup[run]();
    assert.equal(session.browser, browser); assert.equal(browser.dbInfoList, null); assert.deepEqual(browser.typeInfoList, []);
  }
});
test('recursive symbol lookup matches C# for quoted names, nesting, array bounds and standard areas', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'liveSymbol');
  assert.equal(vectors.length, 18);
  for (const v of vectors) {
    const browser = new S7CommPlusProtocolBrowser({}, {});
    browser.dbInfoList = [{ dbName: 'DB.Dot', dbNumber: 1, dbBlockRelid: 0x8a0e0001, dbBlockTiRelid: 1 }];
    browser.typeInfoList = [1, 2, 0x90030000, 0x90020000, 0x90010000, 0x90050000, 0x90060000].map(typeInfo);
    if (v.result.error) {
      await assert.rejects(browser.getPlcTagBySymbol(v.symbol), v.result.error === 'ArgumentOutOfRangeException' ? RangeError : v.result.error === 'ArgumentException' ? TypeError : Error);
    } else {
      const tag = await browser.getPlcTagBySymbol(v.symbol);
      assert.deepEqual({ className: tag?.constructor.name ?? null, address: tag?.address.getAccessString() ?? null,
        crc: tag?.address.symbolCrc ?? null, elements: tag?.aggregateElements.map(e => e.address.getAccessString()) ?? null, error: null }, v.result, v.symbol);
    }
  }
});
test('symbol lookup acquires filtered blocks and type metadata once and invalidates both caches on reset', async () => {
  let blocks = 0, reads = 0, types = 0;
  const browser = new S7CommPlusProtocolBrowser({}, { async readValues(addresses) {
    reads++; assert.equal(addresses[0].getAccessString(), '8A0E0001.1');
    return { result: 0, values: [new d.ValueRID(1)], errors: [0n] };
  } });
  browser.requests.sendExplore = async request => {
    blocks++; assert.deepEqual(request.addressList, [d.Ids.ObjectVariableTypeName]);
    assert.equal(request.filterData.getStructElement(d.Ids.FilterOperation).getValue(), 8);
    assert.equal(request.filterData.getStructElement(d.Ids.FilterValue).getValue(),
      blocks % 2 ? d.Ids.DB_Class_Rid : d.Ids.TechnologyObjectDB_Class_Rid);
    assert.deepEqual(request.filterData.getStructElement(d.Ids.Address).getValue(), Array(32).fill(0));
    const block = new d.PObject(0x8a0e0001, d.Ids.DB_Class_Rid);
    block.addAttribute(d.Ids.ObjectVariableTypeName, new d.ValueWString('DB.Dot'));
    return { result: 0, response: { objects: [block] } };
  };
  browser.requests.explore = async id => { types++; return { result: 0, response: { objects: [typeInfo(id)] } }; };
  for (let run = 0; run < 2; run++) {
    assert.equal((await browser.getPlcTagBySymbol('"DB.Dot".Nested.Value')).address.getAccessString(), '8A0E0001.4.7');
    await browser.getPlcTagBySymbol('"DB.Dot".Nested.Value');
    assert.deepEqual([blocks, reads, types], [(run + 1) * 2, run + 1, (run + 1) * 2]);
    browser.reset();
  }
});
