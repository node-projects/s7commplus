import test from 'node:test';
import assert from 'node:assert/strict';
import { Ids, ItemAddress, PObject, POffsetInfoTypeStd, PVartypeListElement, S7CommPlusArrayDimension as Dimension, Softdatatype as S,
  S7CommPlusTagAccessorCatalog as Catalog, ValueRID, ValueWString, VarInfo, Writer } from '../dist/index.js';
import { S7CommPlusProtocolBrowser as Browser } from '../dist/internal/protocol-browser.js';
import { S7CommPlusProtocolSymbols as Symbols } from '../dist/internal/protocol-symbols.js';

test('address length accounts for the plaintext CRC field and arbitrary VLQ widths without mutating the address', () => {
  const address = new ItemAddress(0x8a0e0001, 0x4000, [0, 127, 128, 0x1fffff, 0x200000, 0x10000000], 0xffffffff);
  for (const omit of [true, false]) {
    const writer = new Writer();
    assert.equal(address.serialize(writer, omit), address.getSerializedLength(omit));
    assert.equal(writer.length, address.getSerializedLength(omit));
    assert.equal(writer.build()[0] === 0, omit);
    assert.equal(address.symbolCrc, 0xffffffff);
  }
  assert.equal(address.getSerializedLength() - address.getSerializedLength(true), 4);
});

test('aggregate, indexed, and cached BOOL addresses align each row to eight bits', () => {
  const info = Object.assign(new VarInfo(), { name: 'DB.Matrix', softdatatype: S.S7COMMP_SOFTDATATYPE_BOOL,
    accessSequence: '8A0E0001.3', arrayElementCount: 6, arrayDimensions: [new Dimension(-1, 2), new Dimension(5, 3)] });
  assert.equal(String(info), info.name);
  const tag = Symbols.createResolvedPlcTag(info);
  const catalog = new Catalog('hash', [info.name], new Map([[info.name, tag]]));
  const cached = Catalog.readFrom(catalog.writeTo(), 'hash').createTags([info.name]).get(info.name);
  for (const matrix of [tag, cached]) {
    assert.deepEqual(matrix.aggregateDimensions, [2, 3]);
    assert.deepEqual(matrix.arrayDimensions, info.arrayDimensions);
    assert.deepEqual(matrix.aggregateElements.map(e => e.address.getLocalId(1)), [0, 1, 2, 8, 9, 10]);
  }
  assert.equal(Symbols.tryCreateResolvedPrimitiveArrayElement(info, 'DB.Matrix[0,7]', '0,7').tag.address.getAccessString(), '8A0E0001.3.A');
});

test('resolved strings retain PLC lengths through indexing and catalog serialization', () => {
  for (const softdatatype of [S.S7COMMP_SOFTDATATYPE_STRING, S.S7COMMP_SOFTDATATYPE_WSTRING]) {
    const info = Object.assign(new VarInfo(), { name: 'DB.Strings', softdatatype, maxStringLength: 11,
      accessSequence: '8A0E0001.1', arrayElementCount: 2, arrayDimensions: [new Dimension(-3, 2)] });
    const aggregate = Symbols.createResolvedPlcTag(info);
    const indexed = Symbols.tryCreateResolvedPrimitiveArrayElement(info, 'DB.Strings[-2]', '-2').tag;
    const catalog = new Catalog('hash', [info.name, indexed.name], new Map([[info.name, aggregate], [indexed.name, indexed]]));
    const cached = Catalog.readFrom(catalog.writeTo(), 'hash').createTags([info.name, indexed.name]);
    assert.equal(cached.get(indexed.name).getMaxStringLength(), 11);
    assert.deepEqual(cached.get(info.name).aggregateElements.map(tag => tag.getMaxStringLength()), [11, 11]);
  }
});

test('structural arrays retain declared shape without creating scalar tags', () => {
  const info = Object.assign(new VarInfo(), { name: 'DB.Structs', softdatatype: S.S7COMMP_SOFTDATATYPE_STRUCT,
    accessSequence: '8A0E0001.1', arrayElementCount: 200000, arrayDimensions: [new Dimension(1, 200000)] });
  const tag = Symbols.createResolvedPlcTag(info);
  assert.deepEqual(tag.arrayDimensions, info.arrayDimensions);
  assert.equal(tag.aggregateElements.length, 0);
  assert.equal(Symbols.tryCreateResolvedPrimitiveArrayElement(info, 'DB.Structs[3]', '3').tag.address.getAccessString(), '8A0E0001.1.2.1');
});

test('datablock discovery accepts nested FW2.x blocks, combines technology objects and flattens type wrappers', async () => {
  const normal = new PObject(0x8a110001, Ids.DB_Class_Rid), technology = new PObject(0x8a0e0002, Ids.TechnologyObjectDB_Class_Rid);
  normal.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('DB'));
  technology.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('TO'));
  const program = new PObject(0, Ids.PLCProgram_Class_Rid);
  program.addObject(normal);
  const browser = new Browser({}, { async readValues(addresses) {
    assert.deepEqual(addresses.map(a => a.accessArea), [normal.relationId, technology.relationId]);
    return { result: 0, values: [new ValueRID(7), new ValueRID(8)], errors: [0n, 0n] };
  } });
  const batches = [[program], [normal, technology]];
  browser.requests.sendExplore = async () => ({ result: 0, response: { returnValue: 0n, objects: batches.shift() } });
  assert.deepEqual((await browser.getListOfDatablocks()).dbInfoList.map(db => db.dbName), ['DB', 'TO']);
  const container = new PObject(0, Ids.ClassOMSTypeInfoContainer), parent = new PObject(7), child = new PObject(8);
  container.addObject(parent);
  parent.addObject(child);
  browser.requests.explore = async () => ({ result: 0, response: { objects: [container] } });
  assert.deepEqual((await browser.getTypeInformation(8)).objList, [child, parent]);
});

test('plaintext browse omits comments, clears CRCs, warms metadata and retries unsupported DB filters after invalidation', async () => {
  const block = new PObject(0x8a110001, Ids.DB_Class_Rid), program = new PObject(0, Ids.PLCProgram_Class_Rid);
  block.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('DB'));
  program.addObject(block);
  const container = new PObject(0, Ids.ClassOMSTypeInfoContainer), type = new PObject(7);
  type.addTagDescription('Member', Object.assign(new PVartypeListElement(), {
    lid: 2, softdatatype: S.S7COMMP_SOFTDATATYPE_DINT, offsetInfoType: new POffsetInfoTypeStd() }));
  container.addObject(type);
  const browser = new Browser({ isPlaintextSession: true }, { async readValues() {
    return { result: 0, values: [new ValueRID(7)], errors: [0n] };
  } });
  let requests = 0;
  browser.requests.explore = async (id, attributes) => {
    requests++;
    if (id === Ids.NativeObjects_thePLCProgram_Rid) {
      assert.deepEqual(attributes, [Ids.ObjectVariableTypeName, Ids.Block_BlockNumber]);
      return { result: 0, response: { returnValue: 0n, objects: [program] } };
    }
    return { result: 0, response: { returnValue: 0n, objects: [container] } };
  };
  browser.requests.sendExplore = async () => {
    requests++;
    return { result: 0, response: { returnValue: 0n, objects: [] } };
  };
  const { varInfoList } = await browser.browse();
  assert.equal(varInfoList[0].symbolCrc, 0);
  assert.equal((await browser.getPlcTagBySymbol('DB.Member')).address.getAccessString(), '8A110001.2');
  assert.equal(requests, 2);
  browser.invalidateSymbolMetadata();
  assert.equal((await browser.getPlcTagBySymbol('DB.Member')).address.getAccessString(), '8A110001.2');
  assert.equal(requests, 5);
});
