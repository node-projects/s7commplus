import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SystemEvent, Reader } from '../dist/index.js';
import { FrameDecoder, frames } from '../dist/protocol.js';

test('SystemEvent agrees with C# for keep-alive, messages and fatal status classification', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'systemEvent');
  assert.equal(vectors.length, 11);
  for (const v of vectors) {
    const bytes = Buffer.from(v.hex, 'hex'), reader = new Reader(bytes);
    const event = SystemEvent.deserializeFromPdu(reader);
    assert.equal(event.isFatalError(), v.fatal);
    assert.equal(event.isData, v.isData); assert.equal(event.isMessage, v.isMessage);
    assert.equal(event.message, v.message);
    assert.equal(event.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    assert.equal(reader.remaining, 0);
    reader.offset = 1;
    assert.equal(new SystemEvent(0xfe).deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 1, v.consumed);
    const wire = Buffer.concat(frames(bytes.subarray(1), 0xfe));
    assert.equal(wire.length, bytes.length + 3);
    for (let split = 0; split <= wire.length; split++) {
      const decoder = new FrameDecoder();
      assert.deepEqual([...decoder.push(wire.subarray(0, split)), ...decoder.push(wire.subarray(split))], [bytes]);
    }
  }
  assert.equal(SystemEvent.deserializeFromPdu(new Reader(Buffer.from([2]))), null);
});

test('nonempty system events interrupt pending fragments with the C# decoder exception', () => {
  const fragments = frames(Buffer.from([1, 2, 3, 4]), 2, 2);
  const event = frames(Buffer.alloc(16), 0xfe)[0];
  const decoder = new FrameDecoder();
  assert.deepEqual(decoder.push(fragments[0]), []);
  assert.throws(() => decoder.push(Buffer.concat([event, fragments[1]])), {
    name: 'NullReferenceException', message: 'Object reference not set to an instance of an object.',
  });
  assert.equal(decoder.version, undefined);
  assert.deepEqual(new FrameDecoder().push(Buffer.from([0x72, 0xfe, 0, 0])), []);
});

test('empty system-event frames match C# discard behavior and preserve following and fragmented PDUs', async () => {
  const { NativeProtocolSession } = await import('../dist/internal/native-protocol-session.js');
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'emptySystemEvent');
  assert.equal(cases.length, 36);
  for (const v of cases) {
    const bytes = Buffer.concat(v.packets.map(hex => Buffer.from(hex, 'hex')));
    for (let split = 0; split <= bytes.length; split++) {
      const decoder = new FrameDecoder(), session = new NativeProtocolSession(); session.lastError = 123;
      const pdus = [...decoder.push(bytes.subarray(0, split)), ...decoder.push(bytes.subarray(split))];
      for (const pdu of pdus) session.enqueueReceivedPdu(pdu);
      assert.equal(session.lastError, v.lastError);
      assert.equal(decoder.version !== undefined, v.fragmented);
      for (const expected of v.reads) {
        const read = await session.receiveNextS7plusPdu(1);
        assert.deepEqual({ result: read.result, hex: read.pdu?.buffer.toString('hex') ?? null }, expected, `${v.version}/${v.mode}/${v.count}/${split}`);
      }
    }
  }
});
