import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Notification, Reader, Writer } from '../dist/index.js';
import { Opcode } from '../dist/constants.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';

test('Notifications match C# values, status words, timestamps, alarm objects and extensions', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'notification');
  assert.equal(vectors.length, 36);
  for (const v of vectors) {
    const bytes = Buffer.from(v.hex, 'hex'), reader = new Reader(bytes);
    const notification = Notification.deserializeFromPdu(reader);
    assert.equal(notification.add1Timestamp, BigInt(v.timestampTicks));
    assert.equal(notification.values.size, v.populated ? 2 : 0);
    assert.equal(notification.returnValues.size, v.populated ? 2 : 0);
    if (v.populated) {
      assert.equal(notification.values.get(0xffffffff).value, -128);
      assert.equal(notification.onlineStatusTableValues.get(255), 0xff040506);
    }
    assert.equal(notification.p2Objects?.length ?? 0, v.tail === 'alarm' ? 2 : 0);
    assert.equal(notification.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    reader.offset = 2;
    assert.equal(new Notification(v.version).deserialize(reader), v.reportedLength);
    assert.equal(reader.offset - 2, v.consumed);
  }
});

test('Notification rejects unknown codes and duplicate items', () => {
  const header = () => new Writer().u8(2).u8(Opcode.Notification).u32(42).u16(0).u16(0).u16(0).u8(1).vlq(1).u8(1);
  for (const code of [0x83, 0x81, 0xff])
    assert.throws(() => Notification.deserializeFromPdu(new Reader(header().u8(code).build())), /Unsupported .*notification return code/);
  const duplicateError = header().u8(3).u32(1).u8(0x13).u32(1).u8(0).u8(0).build();
  assert.throws(() => Notification.deserializeFromPdu(new Reader(duplicateError)), { name: 'ArgumentException', message: 'An item with the same key has already been added. Key: 1' });
  const duplicateValue = header().u8(0x92).u32(1).u8(0).u8(0).u8(0x9b).vlq(1).u8(0).u8(0).u8(0).u8(0).build();
  assert.throws(() => Notification.deserializeFromPdu(new Reader(duplicateValue)), { name: 'ArgumentException', message: 'An item with the same key has already been added. Key: 1' });
  assert.equal(Notification.deserializeFromPdu(new Reader(Buffer.from([2, 0x31]))), null);
});

test('malformed notifications retain C# exception types, diagnostics, cursor and previously decoded entries', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'notificationMalformed');
  assert.equal(cases.length, 54);
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.hex, 'hex')); reader.offset = 2;
    const notification = new Notification(v.version); let length = null, error;
    try { length = notification.deserialize(reader); } catch (failure) { error = failure; }
    assert.equal(length, v.length); assert.equal(reader.offset, v.position);
    assert.equal(error?.name ?? null, v.errorType); assert.equal(error?.message ?? null, v.message);
    assert.equal(notification.subscriptionObjectId, v.SubscriptionObjectId);
    assert.deepEqual([...notification.values].map(([key, value]) => {
      const bytes = new Writer(); value.serialize(bytes); return { key, hex: bytes.build().toString('hex') };
    }), v.values);
    assert.deepEqual([...notification.returnValues].map(([key, value]) => ({ key, value })), v.returnValues);
    const full = new Reader(Buffer.from(v.hex, 'hex'));
    assert.throws(() => Notification.deserializeFromPdu(full), { name: v.errorType, message: v.message });
    assert.equal(full.offset, v.position);
  }
});

test('queued notification header filtering matches C# versions, opcodes and remaining raw messages', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'notificationHeaderDispatch');
  assert.equal(cases.length, 18);
  for (const v of cases) {
    const session = new NativeProtocolSession({ readTimeout: 10, disconnect() {} }); session.setSessionIds(42, 43);
    for (const hex of v.inputs) session.enqueueReceivedPdu(Buffer.from(hex, 'hex'));
    const received = await session.waitForNotification(0, 10);
    assert.equal(received.result, v.result); assert.equal(received.notification?.subscriptionObjectId ?? null, v.id);
    assert.equal(received.notification?.protocolVersion ?? null, v.protocolVersion);
    const raw = await session.receiveNextS7plusPdu(1);
    assert.equal(raw.result, v.rawResult); assert.equal(raw.pdu?.buffer.toString('hex') ?? null, v.rawHex);
    session.closeTransport();
  }
});
