import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ExploreRequest, ValueStruct, ValueDInt, Writer } from '../dist/index.js';
test('Explore requests match C# filter, attribute and integrity options', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'exploreRequest');
  assert.equal(vectors.length, 36);
  for (const v of vectors) {
    const request = Object.assign(new ExploreRequest(v.version), { sessionId: 0xffffffff, sequenceNumber: 65535,
      exploreId: 0x8a0e0001, exploreRequestId: 128, exploreChildsRecursive: 1, exploreParents: 1,
      integrityId: 0xffffffff, withIntegrityId: v.integrity, addressList: Array.from({ length: v.count }, (_, i) => i + 127) });
    if (v.filter) { request.filterData = new ValueStruct(42); request.filterData.addStructElement(1, new ValueDInt(-128)); }
    const writer = new Writer();
    assert.equal(request.serialize(writer), v.length);
    assert.equal(writer.build().toString('hex'), v.hex);
    assert.equal(request.toString().replaceAll('\r\n', '\n'), v.diagnostic);
  }
});
