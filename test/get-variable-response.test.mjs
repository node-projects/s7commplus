import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, GetVariableResponse, GetVarSubstreamedResponse, SetVariableResponse } from '../dist/index.js';
test('single-variable response matches C# direct, prefixed and absent-value parsing', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'getVariableResponse');
  assert.equal(vectors.length, 45);
  for (const v of vectors) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    const Response = v.input === 'set' ? SetVariableResponse : v.input === 'streamed' ? GetVarSubstreamedResponse : GetVariableResponse;
    const response = Response.deserializeFromPdu(reader);
    assert.equal(reader.remaining, 0);
    assert.equal(response.value?.getValue() ?? null, v.expected);
    assert.equal(response.returnValue, BigInt(v.code));
    assert.equal(response.integrityId, 127);
    assert.equal(response.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    reader.offset = 8;
    assert.equal(new Response(v.version).deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 8, v.consumed);
  }
});
