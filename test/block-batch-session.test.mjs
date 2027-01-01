import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { Ids, PObject, ValueBlob, ValueULInt, ValueUDInt, ValueDWord, ValueWString, ValueRID,
  S7Consts, S7CommPlusMetadataService as Metadata, S7CommPlusBlockType } from '../dist/index.js';
import { S7CommPlusProtocolSession as Session } from '../dist/internal/native-protocol-session.js';
const packed = text => Buffer.concat([Buffer.alloc(4), deflateSync(text)]);

test('raw change stamps and compact type information match the C# driver', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const stamps = vectors.filter(v => v.kind === 'blockChangeStamp');
  assert.equal(stamps.length, 12);
  for (const { classId, mode, stamp } of stamps) {
    const block = new PObject(7, classId, 0);
    if (mode !== 'empty') block.addAttribute(Ids.Block_RuntimeModified, new ValueULInt(0xfedcba9876543210n));
    if (mode === 'parameter' || mode === 'all') block.addAttribute(Ids.FunctionalObject_ParameterModified, new ValueUDInt(1));
    if (mode === 'all') {
      block.addAttribute(Ids.Block_CRC, new ValueDWord(0x01234567));
      block.addAttribute(Ids.FunctionalObject_InterfaceSignature, new ValueWString('signature'));
    }
    assert.equal(Metadata.blockChangeStamp(block), stamp);
  }
  const types = vectors.filter(v => v.kind === 'blockTypeInformation');
  assert.equal(types.length, 3);
  for (const { names, xml } of types) {
    const object = new PObject(7);
    object.vartypeList = { elements: names.map(() => ({ lid: 33, attributeFlags: 0x8080, bitoffsetinfoFlags: 135 })) };
    object.varnameList = { names };
    assert.equal(Session.serializeBlockTypeInformation(object), xml);
  }
});

test('structure hash rereads the CPU, reuses only identical data and updates engineering metadata', async () => {
  const metadata = new Metadata({});
  let reads = 0, parses = 0;
  const parse = metadata.parseStructure.bind(metadata);
  metadata.parseStructure = blob => { parses++; return parse(blob); };
  const root = new PObject(), symbols = new PObject(8);
  root.addObject(new PObject(7)); root.addObject(symbols);
  metadata.requests.sendExplore = async () => { reads++; return { result: 0, response: { objects: [root] } }; };
  assert.equal((await metadata.getPlcStructureXml()).result, S7Consts.errS7CommPlusMetadataUnavailable);
  const update = xml => symbols.attributes.set(Ids.ConstantsGlobal_Symbolics, new ValueBlob(0, deflateSync(xml)));
  update('<Root><Entity Rid="9"><Header Type="UDT" Name="Valve" Compatibility="V20"/><FailsafeFingerprint Id="FCompliant" Data="False"/></Entity></Root>');
  const first = await metadata.getPlcStructureHash();
  assert.equal(first.result, 0);
  assert.deepEqual(await metadata.getPlcStructureHash(), first);
  assert.equal(reads, 3); assert.equal(parses, 1);
  const content = metadata.parseBlockContent(9, [metadata.getBlockHeader(9)]).blockContent;
  assert.equal(content.isFailsafeCompliant, false); assert.equal(content.name, 'Valve');
  assert.equal(content.engineeringVersion, 'V20'); assert.equal(content.type, S7CommPlusBlockType.UDT);
  update('<Root/>');
  await metadata.getPlcStructureHash();
  assert.equal(parses, 2);
  assert.equal(metadata.parseBlockContent(9, []).blockContent.engineeringVersion, null);
});

test('batch metadata reuses headers and falls back only for incomplete blocks, preserving input order', async () => {
  const session = new Session(), program = new PObject(1, Ids.PLCProgram_Class_Rid);
  const tech = new PObject(12, Ids.TechnologyObjectDB_Class_Rid), code = new PObject(33, Ids.FB_Class_Rid);
  tech.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Valve'));
  tech.addAttribute(Ids.Block_RuntimeModified, new ValueULInt(99n));
  code.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Run'));
  program.addObject(tech); program.addObject(code);
  const requests = [];
  session.metadata.requests.sendExplore = async request => {
    requests.push(request);
    return { result: 0, response: { objects: [request.exploreId === 12 ? tech : program] } };
  };
  const stamps = new Map();
  const headers = await session.browseBlocksWithChangeStamps(stamps);
  assert.equal(headers.exploreData[0].language, 0);
  assert.equal(requests[0].addressList.length, 8);
  assert.deepEqual([...stamps.keys()], [12]);
  const reads = [];
  session.readValues = async addresses => {
    reads.push(addresses);
    return { result: 0, values: addresses.map(() => null), errors: addresses.map(() => 0xa0278800004effe0n) };
  };
  const batch = await session.getBlockContents([33, 12], true, true);
  assert.deepEqual(batch.contents.map(c => c.name), ['Run', 'Valve']);
  assert.equal(reads.length, 1);
  assert.deepEqual(reads[0].map(address => address.accessSubArea), [Ids.Block_BodyDescription,
    Ids.FunctionalObject_intRefData, Ids.FunctionalObject_extRefData, Ids.DataInterface_InterfaceDescription,
    Ids.Block_BodyDescription, Ids.FunctionalObject_intRefData, Ids.FunctionalObject_extRefData]);
  assert.deepEqual(requests.map(r => r.exploreId), [Ids.NativeObjects_thePLCProgram_Rid, 12]);
  session.readValues = async addresses => {
    if (addresses.length === 2) {
      assert.deepEqual(addresses.map(a => a.accessSubArea), [Ids.DataInterface_LineComments, Ids.DataInterface_InterfaceDescription]);
      return { result: 0, values: [null, new ValueBlob(0, packed('<Interface/>'))], errors: [0xa0278800004effe0n, 0n] };
    }
    assert.equal(addresses.length, 1); assert.deepEqual(addresses[0].lid, [1]);
    return { result: 0, values: [new ValueRID(888)], errors: [0n] };
  };
  session.getTypeInfoByRelId = async id => Object.assign(new PObject(id), { vartypeList: { elements: [] }, varnameList: { names: [] } });
  const expected = '<Object><RelationId>888</RelationId><VartypeList /><VarnameList /></Object>';
  assert.equal((await session.getBlockContents([12], true, false)).contents[0].typeInformation, expected);
  assert.equal((await session.getBlockContent(12)).blockContent.typeInformation, expected);
});
