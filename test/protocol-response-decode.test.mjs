import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';

test('six response classes match C# complete and short body/PDU parsing, return counts and cursor positions', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'protocolResponseDecode');
  assert.ok(vectors.length > 1000);
  for (const vector of vectors) {
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const description = `${vector.name}/${vector.integrity}/${vector.fromPdu}/${vector.hex}`;
    const decode = () => {
      let response;
      if (vector.fromPdu) response = vector.name === 'ExploreResponse'
        ? driver.ExploreResponse.deserializeFromPdu(reader, vector.integrity)
        : driver[vector.name].deserializeFromPdu(reader);
      else {
        response = new driver[vector.name](2); response.withIntegrityId = vector.integrity;
        assert.equal(response.deserialize(reader), vector.reportedLength, description);
      }
      assert.equal(response === null, vector.isNull, description);
      if (response !== null) {
        assert.equal(response.toString().replaceAll('\r\n', '\n'), vector.diagnostic, description);
        let encoded = null;
        if (response.value != null) { const output = new driver.Writer(); response.value.serialize(output); encoded = output.build().toString('hex'); }
        assert.equal(encoded, vector.value, description);
      }
    };
    if (vector.rejected) assert.throws(decode, description); else decode();
    assert.equal(reader.offset, vector.position, description);
  }
});
