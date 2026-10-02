import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Reader, Writer, Ids } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('raw session GetCommentsXml matches actual C# request, sparse ordering, outputs and failures', async () => {
  const cases = vectors.filter(v => v.kind === 'commentsXml'); assert.equal(cases.length, 7);
  for (const v of cases) {
    const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} }); let requestHex;
    session.sendFunctionAndWait = async request => {
      assert.deepEqual(request.addressList, [Ids.ASObjectES_Comment, Ids.DataInterface_LineComments]);
      request.sequenceNumber = 1; request.integrityId = 1; request.sessionId = Ids.ObjectNullServerSession;
      const writer = new Writer(); request.serialize(writer); requestHex = writer.build().toString('hex');
      session.receivedPdu = new Reader(Buffer.from(v.responseHex, 'hex')); return v.sendError;
    };
    const output = { xmlLineComment: 'stale', xmlDbComment: 'stale' }; let result = null, error = null;
    try { result = (await session.getCommentsXml(v.relationId, output)).result; }
    catch (failure) { error = failure instanceof TypeError ? 'cast' : 'decompress'; }
    assert.deepEqual({ kind: v.kind, mode: v.mode, relationId: v.relationId, sendError: v.sendError, responseHex: v.responseHex, requestHex, result,
      xmlLineComment: output.xmlLineComment, xmlDbComment: output.xmlDbComment.replace(/\r\n/g, '\n'), error }, v);
  }
});
test('raw comment response validation leaves initialized output fields on errors', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} });
  session.sendFunctionAndWait = async () => { session.receivedPdu = new Reader(Buffer.alloc(0)); return 0; };
  assert.deepEqual(await session.getCommentsXml(0x52), { result: 0x30004, xmlLineComment: '', xmlDbComment: '' });
});
