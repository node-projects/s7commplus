import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7Consts } from '../dist/index.js';

test('native plaintext callback boundaries retain C# packet completion, malformed diagnostics and recovery state', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'packetBoundary');
  assert.equal(cases.length, 432);
  for (const v of cases) {
    const label = `${v.version}/${v.legacy}/${v.seed}/${v.recovery}/${v.mode}`;
    const session = new NativeProtocolSession(), wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
    if (v.legacy) wire.setLegacySessionKey(Buffer.alloc(24, 0x55));
    session.lastError = 123;
    let failure;
    for (const hex of v.packets) {
      try { wire.decode(Buffer.from(hex, 'hex')); }
      catch (error) { failure = error; break; }
    }
    assert.equal(failure?.name ?? null, v.errorType, label); assert.equal(failure?.message ?? null, v.message, label);
    assert.equal(session.lastError, v.lastError, label);
    assert.equal(wire.decoder.version !== undefined, v.fragmented, label);
    for (const expected of v.reads) {
      const actual = session.tryDequeueReceivedPdu();
      if (expected.result === S7Consts.errCliJobTimeout) assert.equal(actual, null, label);
      else assert.deepEqual({ result: actual.errorCode, hex: actual.pdu?.buffer.toString('hex') ?? null }, expected, label);
    }
    session.closeTransport();
  }
});
