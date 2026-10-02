import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { S7CommPlusSymbolCommentParser as Parser } from '../dist/internal/symbol-comment-parser.js';
import { S7CommPlusMetadataService } from '../dist/services/metadata-service.js';
import { PObject, Ids, ValueWString, ValueBlob, ValueBlobSparseArray } from '../dist/index.js';
test('localized comments match C# for model paths, culture IDs, nested text and reference IDs', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'symbolComments');
  assert.equal(vectors.length, 28);
  for (const v of vectors) {
    const catalog = Parser.parse(0x8a0e0001, 'DB', v.xml, v.model);
    const symbol = catalog.tryGetComments({ name: 'DB.Values[3]', accessSequence: '' });
    const address = catalog.tryGetComments({ name: '', accessSequence: '8a0e0001.A' });
    assert.deepEqual({ count: catalog.count, symbol: symbol ? Object.fromEntries(symbol) : null, address: address ? Object.fromEntries(address) : null },
      { count: v.count, symbol: v.symbol, address: v.address }, v.xml);
  }
});
test('symbol comment metadata requests decompress sparse blobs in key order and preserve request failures', async () => {
  const service = new S7CommPlusMetadataService({});
  const compressed = xml => Buffer.concat([Buffer.alloc(4), deflateSync(Buffer.from(xml))]);
  const object = new PObject(0x8a0e0001);
  object.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('DB'));
  object.addAttribute(Ids.DataInterface_LineComments, new ValueBlobSparseArray(new Map([
    [9, { value: compressed('<Root/>') }], [1, { value: compressed('<Root><Comment Path="1"><DictEntry Language="1033">Comment</DictEntry></Comment></Root>') }],
  ])));
  object.addAttribute(Ids.DataInterface_InterfaceDescription, new ValueBlob(0, compressed('<Root><Part Kind="DBSource"><Member ID="1" Name="Value"/></Part></Root>')));
  service.requests.sendExplore = async request => {
    assert.equal(request.exploreId, 0x8a0e0001); assert.equal(request.exploreChildsRecursive, 1); assert.equal(request.exploreParents, 0);
    assert.deepEqual(request.addressList, [Ids.ObjectVariableTypeName, Ids.DataInterface_LineComments, Ids.DataInterface_InterfaceDescription]);
    return { result: 0, response: { objects: [object] } };
  };
  const result = await service.getSymbolComments(0x8a0e0001);
  assert.equal(result.comments.tryGetComments({ name: 'DB.Value', accessSequence: '' }).get(1033), 'Comment');
  service.requests.sendExplore = async () => ({ result: 99, response: null });
  assert.deepEqual(await service.getSymbolComments(1), { result: 99, comments: null });
});
