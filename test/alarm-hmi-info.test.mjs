import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmHmiInfo, ValueBlob, Reader } from '../dist/index.js';

test('alarm HMI info matches C# syntax versions, unsigned fields, byte counts and diagnostics', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmHmiInfo');
  assert.equal(cases.length, 20);
  for (const v of cases) {
    const bytes = Buffer.from(v.hex, 'hex'), info = new S7CommPlusAlarmHmiInfo();
    const reader = new Reader(Buffer.concat([Buffer.from([0]), bytes, Buffer.from([42])])); reader.offset = 1;
    assert.equal(info.deserialize(reader), v.consumed); assert.equal(reader.u8(), 42);
    for (const [key, value] of Object.entries(v.fields)) assert.equal(info[key[0].toLowerCase() + key.slice(1)], value);
    assert.equal(info.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    assert.equal(S7CommPlusAlarmHmiInfo.fromValueBlob(new ValueBlob(0, bytes)).toString().replaceAll('\r\n', '\n'), v.blobDiagnostic);
    for (let length = 0; length < bytes.length; length++) assert.throws(() => S7CommPlusAlarmHmiInfo.fromValueBlob(new ValueBlob(0, bytes.subarray(0, length))));
  }
});

test('reused HMI decoder retains fields absent in earlier syntax revisions', () => {
  const info = new S7CommPlusAlarmHmiInfo();
  info.deserialize(new Reader(Buffer.from('010200011234567809010203abcd040506', 'hex')));
  info.deserialize(new Reader(Buffer.from('010000020000000107', 'hex')));
  assert.equal(info.syntaxId, 256); assert.equal(info.clientAlarmId, 1); assert.equal(info.reserved1, 1); assert.equal(info.alarmClass, 0xabcd);
  assert.ok(!info.toString().includes('<AlarmClass>'));
});
