import test from 'node:test';
import assert from 'node:assert/strict';
import { FrameDecoder, frames } from '../dist/protocol.js';
import { Reader, Writer, ItemAddress, S7CommPlusClient, Datatype as D, encodeValue, decodeValue, value } from '../dist/index.js';

test('S7CommPlus reassembly across every TCP split, multiple PDUs, and tiny fragments', () => {
  const payload = Buffer.from(Array.from({ length: 203 }, (_, i) => i));
  const wire = Buffer.concat([...frames(payload, 2, 17), ...frames(Buffer.from('second'), 2)]);
  for (let split = 1; split < wire.length; split++) {
    const decoder = new FrameDecoder();
    assert.deepEqual([...decoder.push(wire.subarray(0, split)), ...decoder.push(wire.subarray(split))], [Buffer.concat([Buffer.from([2]), payload]), Buffer.from([2, ...Buffer.from('second')])]);
  }
});
test('malformed frames and values are rejected without unbounded allocations', () => {
  assert.throws(() => new FrameDecoder().push(Buffer.from('73020000', 'hex')));
  assert.throws(() => new FrameDecoder().push(Buffer.from('72020000', 'hex')));
  assert.throws(() => new FrameDecoder(3).push(Buffer.concat(frames(Buffer.alloc(4), 2))));
  // C# consumes at most five octets and returns the wrapping UInt32 value.
  const continued = new Reader(Buffer.from('808080808000', 'hex'));
  assert.equal(continued.vlq(), 0n); assert.equal(continued.offset, 5);
  assert.throws(() => decodeValue(new Reader(Buffer.from('001580', 'hex'))));
  // Null arrays retain their UInt32 logical count without allocating elements.
  assert.equal(decodeValue(new Reader(Buffer.from('1000ffffffff7f', 'hex'))).count, 0xffffffff);
  assert.throws(() => decodeValue(new Reader(Buffer.from('007f', 'hex'))));
  assert.throws(() => new Writer().vlq(Number.MAX_SAFE_INTEGER + 1, 64));
  assert.throws(() => ItemAddress.parse('8A0E0001..1'));
  assert.throws(() => ItemAddress.parse('100000000.1'));
});
test('Unicode and 64-bit values preserve exact values', () => {
  const cases = [value(D.WString, 'Grüße 世界 😀'), value(D.ULInt, 0xffffffffffffffffn), value(D.LInt, -0x8000000000000000n), value(D.UDInt, [0, 128, 4294967295], 0xa0)];
  for (const item of cases) assert.deepEqual(decodeValue(new Reader(encodeValue(item).build())), item);
});
test('writes require explicit enablement even before connecting', async () => {
  const client = new S7CommPlusClient({ address: '127.0.0.1' });
  await assert.rejects(client.write([]), /Writes are disabled/);
  await client.dispose();
});
