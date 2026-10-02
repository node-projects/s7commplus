import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ExploreResponse, Reader } from '../dist/index.js';
test('Explore response matches C# sibling/nested objects, diagnostics and cursor boundaries', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'exploreResponse');
  assert.equal(vectors.length, 18);
  for (const v of vectors) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    const response = ExploreResponse.deserializeFromPdu(reader, v.integrity);
    assert.equal(response.objects.length, v.count);
    assert.equal(response.integrityId, v.integrity ? 0xffffffff : 0);
    assert.equal(response.returnValue, 128n);
    assert.equal(reader.remaining, 1);
    assert.equal(response.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    reader.offset = 8;
    const body = new ExploreResponse(v.version); body.withIntegrityId = v.integrity;
    assert.equal(body.deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 8, v.consumed);
  }
});
