import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FrameDecoder } from '../dist/protocol.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7Consts } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('mixed-version fragments and trailers match C# first-version ownership and legacy digest behavior', () => {
  const cases = vectors.filter(v => v.kind === 'mixedFragments');
  assert.equal(cases.length, 162);
  for (const v of cases) {
    const chunks = v.packets.map(hex => Buffer.from(hex, 'hex'));
    const bytes = Buffer.concat(chunks), expected = v.reads.filter(read => read.hex !== null).map(read => read.hex);
    assert.equal(expected.length, 1);
    for (let split = 0; split <= bytes.length; split++) {
      const decoder = new FrameDecoder(); if (v.legacy) decoder.setLegacySessionKey(Buffer.alloc(24, 0x55));
      const pdus = [...decoder.push(bytes.subarray(0, split)), ...decoder.push(bytes.subarray(split))];
      assert.deepEqual(pdus.map(pdu => pdu.toString('hex')), expected, `${v.first}/${v.second}/${v.third}/${v.trailer}/${v.legacy}/${split}`);
      assert.equal(decoder.version !== undefined, v.fragmented);
    }
  }
});

test('mixed fragments pass through the native ISO adapter with C# raw channel results and LastError', () => {
  const cases = vectors.filter(v => v.kind === 'mixedFragments'); assert.equal(cases.length, 162);
  for (const v of cases) {
    let faults = 0, closes = 0;
    const session = new NativeProtocolSession({ receiveFailed() { faults++; } });
    const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
    wire.client.socket = { connected: true, close() { closes++; return 0; } };
    if (v.legacy) wire.setLegacySessionKey(Buffer.alloc(24, 0x55));
    session.lastError = 123;
    for (const hex of v.packets) wire.decode(Buffer.from(hex, 'hex'));
    assert.equal(session.lastError, v.lastError);
    for (const expected of v.reads) {
      const actual = session.tryDequeueReceivedPdu();
      if (expected.result === S7Consts.errCliJobTimeout) assert.equal(actual, null);
      else assert.deepEqual({ result: actual.errorCode, hex: actual.pdu?.buffer.toString('hex') ?? null }, expected);
    }
    assert.equal(faults, 0); assert.equal(closes, 0); assert.equal(wire.isConnected, true);
    assert.equal(wire.decoder.version !== undefined, v.fragmented);
    session.closeTransport();
  }
});
