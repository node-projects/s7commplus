import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PlcStructureXmlParser as Parser } from '../dist/internal/plc-structure-xml-parser.js';
import { S7CommPlusMetadataService as Service, PObject, ValueBlob, Ids, S7CommPlusProgramChangeMarker } from '../dist/index.js';
const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'plcStructure');

test('program-change markers use CLR whitespace rules for default hash algorithms', () => {
  for (const value of [null, '', ' ', '\u0085', '\u2007'])
    assert.equal(new S7CommPlusProgramChangeMarker(null, null, 0, 0, value).hashAlgorithm, 'SHA-256');
  for (const value of ['\ufeff', '\u200b', ' SHA-256 ', 'custom'])
    assert.equal(new S7CommPlusProgramChangeMarker(null, null, 0, 0, value).hashAlgorithm, value);
});
test('structure whitespace and name fallback match actual C# Unicode semantics', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const names = vectors.filter(v => v.kind === 'plcStructureWhitespace');
  const empty = vectors.filter(v => v.kind === 'plcStructureEmptyInput');
  assert.equal(names.length, 11); assert.equal(empty.length, 5);
  for (const vector of names) {
    const snapshot = Parser.createSnapshot(vector.xml);
    assert.deepEqual(JSON.parse(JSON.stringify(snapshot.structure)), vector.structure);
    assert.equal(snapshot.programChangeMarker.structureHash, vector.hash);
    assert.equal(snapshot.programChangeMarker.tagTableCount, vector.tagTableCount);
  }
  for (const vector of empty) {
    if (vector.rejected) assert.throws(() => Parser.parse(vector.xml));
    else assert.deepEqual(Parser.parse(vector.xml), []);
  }
});
test('PLC structure tree and change markers match C# including namespaces, duplicate entities and timestamp precision', () => {
  assert.equal(cases.length, 10);
  for (const v of cases) {
    const snapshot = Parser.createSnapshot(v.xml);
    const actual = JSON.parse(JSON.stringify(snapshot.structure, (_, value) => typeof value === 'bigint' ? String(value) : value));
    assert.deepEqual(actual, v.structure); assert.equal(snapshot.programChangeMarker.structureHash, v.hash);
    assert.equal(snapshot.programChangeMarker.blockCount, v.blockCount); assert.equal(snapshot.programChangeMarker.tagTableCount, v.tagTableCount);
    assert.equal(snapshot.structure[0].children[0].children[0].children[0].isBlock, true);
  }
  assert.deepEqual(Parser.createSnapshot(null).structure, []);
  assert.deepEqual(Parser.parse('<Root/>'), []);
  assert.throws(() => Parser.parse('<Root>'));
});
test('structure metadata request decodes nested compressed XML and returns an empty snapshot on request failure', async () => {
  const service = new Service({}), root = new PObject(1), child = new PObject(2), grandchild = new PObject(3);
  root.addObject(child); child.addObject(grandchild);
  grandchild.addAttribute(Ids.ConstantsGlobal_Symbolics, new ValueBlob(0, deflateSync(Buffer.from(cases[0].xml))));
  service.requests.sendExplore = async request => {
    assert.equal(request.exploreParents, 1); assert.equal(request.exploreChildsRecursive, 1);
    assert.equal(request.exploreId, (Ids.Constants | 0xffff) >>> 0);
    assert.deepEqual(request.addressList, [Ids.ConstantsGlobal_Symbolics]);
    return { result: 0, response: { objects: [root] } };
  };
  const reply = await service.getPlcStructureXml(); assert.equal(reply.plcStructure.xml, cases[0].xml);
  service.requests.sendExplore = async () => ({ result: 42, response: null });
  const failed = await service.getPlcStructureXml(); assert.equal(failed.result, 42); assert.equal(failed.plcStructure.xml, '');
});
