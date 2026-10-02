import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as driver from '../dist/index.js';
import { createClrDateTime } from '../dist/internal/clr-date-time.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
function create(type, initial = true) {
  const tag = new driver['PlcTag' + type]('Test', new driver.ItemAddress(), 123);
  if (initial) tag.value = createClrDateTime(2001, 2, 3, 4, 5, 6) + 7890123n;
  tag.quality = 0x80; tag.lastReadError = 55n; tag.lastWriteError = 77n;
  return tag;
}
function capture(tag) {
  const writer = new driver.Writer().u8(99); let length = null, writeError, diagnosticError, diagnostic = null;
  try { length = tag.getWriteValue().serialize(writer); } catch (failure) { writeError = failure; }
  try { diagnostic = tag.toString(); } catch (failure) { diagnosticError = failure; }
  return { ticks: tag.value.toString(), quality: tag.quality, lastReadError: tag.lastReadError.toString(),
    lastWriteError: tag.lastWriteError.toString(), length, encoded: writer.build().toString('hex'),
    writeError: fault(writeError), diagnostic, diagnosticError: fault(diagnosticError) };
}

test('DATE and DATE_AND_TIME setters retain actual C# tick bounds, submilliseconds, argument errors and state', () => {
  const cases = vectors.filter(v => v.kind === 'dateTagSetterBehavior'); assert.equal(cases.length, 34);
  for (const v of cases) {
    const tag = create(v.type, v.ticks !== null); let setterError;
    try { if (v.ticks !== null) tag.value = BigInt(v.ticks); } catch (failure) { setterError = failure; }
    assert.deepEqual({ setterError: fault(setterError), state: capture(tag) },
      { setterError: v.setterError, state: v.state }, `${v.type}/${v.ticks}`);
  }
});

test('DATE reads retain actual C# exact type/error routing and old values', () => {
  const cases = vectors.filter(v => v.kind === 'dateTagReadBehavior'); assert.equal(cases.length, 54);
  for (const v of cases) {
    const tag = create('Date'), value = v.input === -2 ? null : v.input === -1 ? new driver.ValueWord(1) : new driver.ValueUInt(v.input, v.flags);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag) },
      { readError: v.readError, state: v.state }, `${v.input}/${v.flags}/${v.errorCode}`);
  }
});

test('DATE_AND_TIME reads retain C# indexed prefixes, calendar/time failures, both assignments and byte-field behavior', () => {
  const cases = vectors.filter(v => v.kind === 'dateTimeReadBehavior'); assert.equal(cases.length, 18606);
  for (const v of cases) {
    const tag = create('DateAndTime'), value = v.mode === 'nullObject' ? null : v.mode === 'wrongType'
      ? new driver.ValueByteArray(v.bytes) : new driver.ValueUSIntArray(v.bytes);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag) },
      { readError: v.readError, state: v.state }, `${v.mode}/${JSON.stringify(v.bytes)}/${v.errorCode}`);
  }
});

test('native Gregorian constructor retains actual CLR calendar validation order, leap rules, exact ticks and faults', () => {
  const cases = vectors.filter(v => v.kind === 'clrDateConstructor'); assert.equal(cases.length, 8640);
  for (const v of cases) {
    let ticks = null, error;
    try { ticks = createClrDateTime(v.year, v.month, v.day, v.hour, v.minute, v.second).toString(); } catch (failure) { error = failure; }
    assert.deepEqual({ ticks, fault: fault(error) }, { ticks: v.ticks, fault: v.fault },
      `${v.year}/${v.month}/${v.day}/${v.hour}/${v.minute}/${v.second}`);
  }
});

test('DATE matches actual C# ticks, wire bytes and diagnostics for all 65536 day words', () => {
  const cases = vectors.filter(v => v.kind === 'dateAllWords'); assert.equal(cases.length, 1);
  const [v] = cases, rows = Buffer.from(v.rows, 'base64'), diagnostics = createHash('sha256'), prefix = Buffer.alloc(4);
  assert.equal(v.rowSize, 15); assert.equal(v.rowCount, 65536); assert.equal(rows.length, v.rowSize * v.rowCount);
  for (let days = 0; days < v.rowCount; days++) {
    const tag = create('Date'); tag.processReadResult(new driver.ValueUInt(days), 0n);
    const offset = days * v.rowSize, writer = new driver.Writer().u8(99);
    assert.equal(tag.value, rows.readBigInt64LE(offset)); assert.equal(tag.quality, rows.readInt16LE(offset + 8));
    assert.equal(tag.lastReadError, 0n); assert.equal(tag.lastWriteError, 77n);
    assert.equal(tag.getWriteValue().serialize(writer), 4);
    assert.deepEqual(writer.build(), rows.subarray(offset + 10, offset + 15), `${days}/write`);
    const text = Buffer.from(tag.toString(), 'utf8'); prefix.writeInt32LE(text.length); diagnostics.update(prefix); diagnostics.update(text);
  }
  assert.equal(diagnostics.digest('hex'), v.diagnosticsSha256);
});
