import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, Datatype, decodeValue, value } from '../dist/index.js';
import { toProtocolValue } from '../dist/core/value-conversion.js';
test('compatibility values convert to protocol classes without changing C# outbound bytes', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'value');
  assert.ok(vectors.length > 30);
  for (const vector of vectors) {
    const bytes = Buffer.from(vector.hex, 'hex');
    const input = vector.blobElements === null ? decodeValue(new Reader(bytes))
      : value(Datatype.Blob, vector.blobElements.map(blob => ({ rootId: blob.rootId,
        data: Buffer.from(blob.dataHex, 'hex'), flags: blob.flags })), bytes[0]);
    const converted = toProtocolValue(input), writer = new Writer();
    converted.serialize(writer);
    assert.equal(writer.build().toString('hex'), vector.hex, vector.input);
  }
});
