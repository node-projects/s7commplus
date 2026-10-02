import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'multiResponse');
test('multi-variable response fields, values, errors and diagnostics agree with C#', () => {
  assert.equal(vectors.length, 36);
  for (const v of vectors) {
    const reader = new d.Reader(Buffer.from(v.hex, 'hex'));
    const response = d[v.input].deserializeFromPdu(reader);
    assert.equal(reader.remaining, 0);
    assert.equal(response.protocolVersion, v.version);
    assert.equal(response.sequenceNumber, 65535);
    assert.equal(response.integrityId, 0xffffffff);
    assert.equal(response.returnValue, BigInt(v.error));
    assert.equal(response.errorValues.size, v.count);
    assert.equal(response.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    if (response instanceof d.GetMultiVariablesResponse && v.count > 0) {
      assert.ok(response.values.get(128) instanceof d.ValueDInt);
      assert.equal(response.values.get(128).getValue(), -2147483648);
      assert.equal(response.values.get(129).getValue(), 'Grüße世界');
    }
    reader.offset = 8;
    const body = new d[v.input](v.version);
    assert.equal(body.deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 8, v.consumed);
  }
});
test('response factory returns null for wrong opcode/function', () => {
  for (const v of vectors) {
    const bytes = Buffer.from(v.hex, 'hex');
    const opcode = Buffer.from(bytes); opcode[1] = 0xff;
    assert.equal(d[v.input].deserializeFromPdu(new d.Reader(opcode)), null);
    const fn = Buffer.from(bytes); fn[4] = fn[5] = 0xff;
    assert.equal(d[v.input].deserializeFromPdu(new d.Reader(fn)), null);
  }
});
