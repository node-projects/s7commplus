import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FrameDecoder, frames } from '../dist/protocol.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyFraming');
test('legacy protected frame reassembly matches the C# receive dispatcher at every TCP split', () => {
  assert.equal(vectors.length, 12);
  for (const v of vectors) {
    const wire = Buffer.concat(v.packets.map(p => Buffer.from(p, 'hex')));
    for (let split = 1; split < wire.length; split++) {
      const decoder = new FrameDecoder(); decoder.setLegacySessionKey(Buffer.from(v.key, 'hex'));
      const decode = () => [...decoder.push(wire.subarray(0, split)), ...decoder.push(wire.subarray(split))];
      if (v.error) assert.throws(decode, /digest mismatch/);
      else assert.deepEqual(decode().map(p => p.toString('hex')), [v.received]);
    }
  }
});
test('outgoing protected frames match C# digest bytes and accept smaller negotiated fragment sizes', () => {
  const v = vectors.find(v => v.parts === 1 && v.mutation === 0);
  const key = Buffer.from(v.key, 'hex'), payload = Buffer.from(v.received.slice(2), 'hex');
  assert.deepEqual(frames(payload, 3, 39, key).map(p => p.toString('hex')), v.packets);
  assert.deepEqual(frames(payload, 3, 38, key).map(p => p.toString('hex')), v.packets);
  assert.deepEqual(frames(payload, 2, 3, key), frames(payload, 2, 3));
});
test('legacy key replacement copies caller bytes and can disable protection', () => {
  const payload = Buffer.from('test'), key = Buffer.alloc(24, 7), next = Buffer.alloc(24, 8);
  const decoder = new FrameDecoder(); decoder.setLegacySessionKey(key); key.fill(0);
  assert.deepEqual(decoder.push(Buffer.concat(frames(payload, 3, 987, Buffer.alloc(24, 7)))), [Buffer.concat([Buffer.from([3]), payload])]);
  decoder.setLegacySessionKey(next);
  assert.deepEqual(decoder.push(Buffer.concat(frames(payload, 3, 987, next))), [Buffer.concat([Buffer.from([3]), payload])]);
  decoder.setLegacySessionKey();
  assert.deepEqual(decoder.push(Buffer.concat(frames(payload, 3))), [Buffer.concat([Buffer.from([3]), payload])]);
  assert.throws(() => decoder.setLegacySessionKey(Buffer.alloc(23)), /24 bytes/);
});
