import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { InitSslResponse, DeleteObjectResponse, Reader } from '../dist/index.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { ItemAddress } from '../dist/address.js';
import { S7CommPlusSecurityMode } from '../dist/security.js';

test('pipelined reads restore caller order from reversed C# replies with and without integrity trailers', async () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'pipelineDispatch');
  assert.equal(vectors.length, 2);
  for (const v of vectors) {
    const session = new NativeProtocolSession({ sessionId: 1, readTimeout: 2000, disconnect() {} });
    session.negotiatedSecurityMode = v.plaintext ? S7CommPlusSecurityMode.Plaintext : S7CommPlusSecurityMode.Tls;
    session.readPipelineDepth = 2;
    session.communicationResources.tagsPerReadRequestMax = 1;
    let sent = 0;
    session.wireTransport = { setTransportTimeouts() {}, removeAllListeners() {}, close() {}, send() {
      if (++sent === 2) for (const hex of v.replies) session.onDataReceived(Buffer.from(hex, 'hex'));
    } };
    const response = await session.readValues(v.addresses.map(address => new ItemAddress(address)));
    assert.equal(response.result, v.result);
    assert.deepEqual(response.values.map(value => value.getValue()), v.values);
    assert.deepEqual(response.errors, v.errors.map(BigInt));
    assert.equal(sent, 2);
  }
});

test('InitSSL and delete responses match C# error extensions and integrity boundaries', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => ['initSslResponse', 'deleteObjectResponse'].includes(v.kind));
  assert.equal(vectors.length, 36);
  for (const v of vectors) {
    const Response = v.kind === 'initSslResponse' ? InitSslResponse : DeleteObjectResponse;
    const bytes = Buffer.from(v.hex, 'hex'), reader = new Reader(bytes);
    const response = Response.deserializeFromPdu(reader, v.integrity);
    assert.equal(response.returnValue, v.error === 'none' ? 0n : 0x4000000000000080n);
    assert.equal(response.integrityId, v.integrity ? 0xffffffff : 0);
    if (v.kind === 'deleteObjectResponse') assert.equal(response.deleteObjectId, 0xffffffff);
    assert.equal(reader.remaining, 1);
    assert.equal(response.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    reader.offset = 8;
    assert.equal(new Response(v.version, v.integrity).deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 8, v.consumed);
    assert.equal(v.truncated.length, bytes.length - 1);
    for (let size = 0; size < bytes.length - 1; size++) {
      const partial = new Reader(bytes.subarray(0, size));
      if (v.truncated[size].rejected) assert.throws(() => Response.deserializeFromPdu(partial, v.integrity));
      else assert.doesNotThrow(() => Response.deserializeFromPdu(partial, v.integrity));
      assert.equal(partial.offset, v.truncated[size].position, `${v.kind}/${v.error}/${v.integrity}/${size}`);
    }
    const wrong = Buffer.from(bytes); wrong[1] = 0x31;
    assert.equal(Response.deserializeFromPdu(new Reader(wrong), v.integrity), null);
    wrong[1] = 0x32; wrong.writeUInt16BE(0, 4);
    assert.equal(Response.deserializeFromPdu(new Reader(wrong), v.integrity), null);
  }
});
