import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { S7CommPlusMetadataService as Service, PObject, Ids, ValueBlob, ValueBlobSparseArray, BlobEntry,
  ValueWString, ValueWStringSparseArray, ValueUInt, ValueULInt, S7CommPlusBinaryArtifactType as Artifact } from '../dist/index.js';
const packed = text => Buffer.concat([Buffer.alloc(4), deflateSync(Buffer.from(text))]);
const sparse = entries => new ValueBlobSparseArray(new Map(entries.map(([key, text]) => [key, new BlobEntry(0, packed(text))])));
test('block content separates binary artifacts, preserves reference order and decodes every requested content category', async () => {
  const service = new Service({}), obj = new PObject(0x8a0e002a, Ids.DB_Class_Rid);
  obj.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('Block'));
  obj.addAttribute(Ids.Block_BlockLanguage, new ValueUInt(4));
  obj.addAttribute(Ids.Block_RuntimeModified, new ValueULInt(0xfedcba9876543210n));
  obj.addAttribute(Ids.ASObjectES_Comment, new ValueWStringSparseArray(new Map([[1031, 'Kommentar']])));
  obj.addAttribute(Ids.DataInterface_LineComments, sparse([[9, 'first inserted'], [1, 'smaller key']]));
  obj.addAttribute(Ids.DataInterface_InterfaceDescription, new ValueBlob(0, packed('<Interface/>')));
  const body = sparse([[9, 'last'], [2, 'first']]);
  const binary = Buffer.from([0, 1, 2, 3]); body.getValue().set(Artifact.PlcFamily, new BlobEntry(0, binary));
  obj.addAttribute(Ids.Block_BodyDescription, body);
  obj.addAttribute(Ids.FunctionalObject_Code, new ValueBlob(0, Buffer.alloc(8, 255)));
  obj.addAttribute(Ids.FunctionalObject_DebugInfo, new ValueBlob(0, packed('debug')));
  obj.addAttribute(Ids.FunctionalObject_extRefData, sparse([[9, 'ext9'], [1, 'ext1']]));
  obj.addAttribute(Ids.FunctionalObject_intRefData, sparse([[2, 'int2']]));
  obj.addAttribute(Ids.FunctionalObject_NetworkComments, sparse([[8, '<Comment RefID="42"/>']]));
  obj.addAttribute(Ids.FunctionalObject_NetworkTitles, new ValueWStringSparseArray(new Map([[8, '<Title RefId="43"/>'], [9, 'plain']])));
  let sent;
  service.requests.sendExplore = async request => { sent = request; return { result: 0, response: { objects: [obj] } }; };
  const { result, blockContent: content } = await service.getBlockContent(obj.relationId);
  assert.equal(result, 0); assert.equal(sent.addressList.length, 17); assert.equal(sent.exploreChildsRecursive, 1);
  assert.equal(sent.exploreId, obj.relationId); assert.equal(sent.exploreParents, 0);
  assert.equal(content.name, 'Block'); assert.equal(content.number, 42); assert.equal(content.language, 4);
  assert.equal(content.xmlLineComment, 'first inserted'); assert.equal(content.xmlComments.get(1031), 'Kommentar');
  assert.equal(content.interfaceDescription, '<Interface/>'); assert.deepEqual(content.blockBody, ['first', 'last']);
  assert.equal(content.binaryArtifacts.get(Artifact.PlcFamily), binary);
  assert.deepEqual(content.externalReferences, ['ext9', 'ext1']); assert.deepEqual(content.internalReferences, ['int2']);
  assert.equal(content.functionalObjectCode, ''); assert.equal(content.functionalObjectCodeBytes.length, 8);
  assert.equal(content.functionalObjectDebugInfo, 'debug'); assert.equal(content.codeModifiedTimestampBytes.toString('hex'), 'fedcba9876543210');
  assert.equal(content.networkComments.get(42), '<Comment RefID="42"/>'); assert.equal(content.networkTitles.get(43), '<Title RefId="43"/>');
  assert.equal(content.networkTitles.get(9), 'plain');
  assert.equal(content.onlineMetadata.get(Ids.Block_RuntimeModified), String(0xfedcba9876543210n));
  service.requests.sendExplore = async () => ({ result: 87, response: null });
  assert.deepEqual(await service.getBlockContent(1), { result: 87, blockContent: null });
});
test('XML text reference IDs require valid complete XML and root attributes, preserving fallback keys', () => {
  for (const [xml, expected] of [['<x RefID="42"/>', 42], ['<x xmlns:n="urn:test" n:rEfId="&#52;2"/>', 42],
    ['<x RefID="+42"/>', 42], ['<x RefID="4294967295"/>', 4294967295], ['<x RefID="4294967296"/>', null],
    ['<x><y RefID="3"/></x>', null], ['<x RefID="42">', null], ['<x RefID="42"/><y/>', null],
    ['<x RefID="-1"/>', null], ['<x RefID="0x42"/>', null], ['not xml', null]])
    assert.equal(Service.tryReadTextRefId(xml), expected, xml);
});
