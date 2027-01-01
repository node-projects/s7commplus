import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
import { GetMultiVariablesReadResponse } from '../dist/core/get-multi-variables-read-response.js';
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

test('ordered reader stages C# values and errors at the requested offset, preserving missing items', () => {
  for (const v of vectors.filter(v => v.input === 'GetMultiVariablesResponse')) {
    const bytes = Buffer.from(v.hex, 'hex');
    const reader = new d.Reader(bytes);
    const response = GetMultiVariablesReadResponse.readHeader(reader);
    const values = Array(131).fill(null), errors = Array(131).fill(-1n);
    assert.equal(response.readItems(reader, values, errors, 1, 129), 0);
    assert.equal(reader.remaining, 0);
    assert.equal(response.sequenceNumber, 65535);
    assert.equal(response.integrityId, 0xffffffff);
    assert.equal(response.returnValue, BigInt(v.error));
    const reference = d.GetMultiVariablesResponse.deserializeFromPdu(new d.Reader(bytes), v.count);
    for (let i = 0; i < values.length; i++) {
      assert.deepEqual(values[i], reference.values.get(i) ?? null);
      assert.equal(errors[i], reference.errorValues.get(i) ?? (reference.values.has(i) ? 0n : -1n));
    }
    for (let prefix = 0; prefix < bytes.length; prefix++) {
      const partial = new d.Reader(bytes.subarray(0, prefix));
      const header = GetMultiVariablesReadResponse.readHeader(partial);
      if (prefix < 11) assert.equal(header, null);
      else assert.throws(() => header.readItems(partial, values.fill(null), errors, 1, 129));
    }
  }
});

test('ordered reader rejects duplicate or out-of-range values and errors', () => {
  for (const errors of [true, false]) for (const indices of [[1, 1], [2]]) {
    const body = new d.Writer().vlq(0);
    if (errors) body.vlq(0);
    for (const index of indices) {
      body.vlq(index);
      if (errors) body.vlq(0x9000);
      else new d.ValueBool(true).serialize(body);
    }
    body.u32(0);
    const response = new GetMultiVariablesReadResponse();
    assert.equal(response.readItems(new d.Reader(body.build()), [null], [-1n], 0, 1), d.S7Consts.errIsoInvalidPDU);
  }
});
