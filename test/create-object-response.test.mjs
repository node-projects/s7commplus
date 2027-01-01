import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CreateObjectResponse, Reader, ValueWString } from '../dist/index.js';

test('CreateObject leaves the object-like integrity prefix untouched when transport bit 1 is clear', () => {
  const reader = new Reader(Buffer.from('0232000004CA000015E93400018780809F72AB6A00000000', 'hex'));
  const reply = CreateObjectResponse.deserializeFromPdu(reader);
  assert.equal(reply.responseObject, null);
  assert.match(reply.toString(), /<ResponseObject><\/ResponseObject>/);
  assert.equal(reader.offset, 18);
  assert.equal(reader.count(), 0x15ea);
});

test('CreateObject response matches C# object nesting, ID lists and cursor boundaries', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'createObjectResponse');
  assert.equal(vectors.length, 18);
  for (const v of vectors) {
    const bytes = Buffer.from(v.hex, 'hex'), reader = new Reader(bytes);
    const response = CreateObjectResponse.deserializeFromPdu(reader);
    assert.equal(response.objectIdCount, v.count);
    assert.deepEqual(response.objectIds, Array.from({ length: v.count }, (_, i) => 0xffffffff - i));
    assert.ok(response.responseObject.getAttribute(128) instanceof ValueWString);
    assert.equal(reader.remaining, 3);
    assert.equal(response.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    reader.offset = 8;
    assert.equal(new CreateObjectResponse(v.version).deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 8, v.consumed);
    assert.equal(v.truncated.length, bytes.length - 3);
    for (let size = 0; size < bytes.length - 3; size++) {
      const partial = new Reader(bytes.subarray(0, size));
      if (v.truncated[size].rejected) assert.throws(() => CreateObjectResponse.deserializeFromPdu(partial));
      else assert.doesNotThrow(() => CreateObjectResponse.deserializeFromPdu(partial));
      assert.equal(partial.offset, v.truncated[size].position, `${v.version}/${v.count}/${v.nested}/${size}`);
    }
    const wrong = Buffer.from(bytes); wrong[1] = 0x31;
    assert.equal(CreateObjectResponse.deserializeFromPdu(new Reader(wrong)), null);
    wrong[1] = 0x32; wrong.writeUInt16BE(0, 4);
    assert.equal(CreateObjectResponse.deserializeFromPdu(new Reader(wrong)), null);
  }
});
