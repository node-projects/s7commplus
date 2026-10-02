import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as driver from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
function create(type, initial = true) {
  const tag = new driver['PlcTag' + type]('Test', new driver.ItemAddress(), 123);
  if (initial) {
    if (type === 'S5Time') { tag.timeValue = 123; tag.timeBase = 2; }
    else tag.value = ['Time', 'TimeOfDay'].includes(type) ? 11 : 11n;
  }
  tag.quality = 0x80; tag.lastReadError = 55n; tag.lastWriteError = 77n;
  return tag;
}
function capture(tag, type) {
  const writer = new driver.Writer().u8(99); let length = null, writeError, diagnosticError, diagnostic = null;
  try { length = tag.getWriteValue().serialize(writer); } catch (failure) { writeError = failure; }
  try { diagnostic = tag.toString(); } catch (failure) { diagnosticError = failure; }
  return { value: type === 'S5Time' ? null : tag.value.toString(), timeValue: type === 'S5Time' ? tag.timeValue : null,
    timeBase: type === 'S5Time' ? tag.timeBase : null, quality: tag.quality, lastReadError: tag.lastReadError.toString(),
    lastWriteError: tag.lastWriteError.toString(), length, encoded: writer.build().toString('hex'),
    writeError: fault(writeError), diagnostic, diagnosticError: fault(diagnosticError) };
}
const scalar = (type, value) => ['Time', 'TimeOfDay', 'S5Time'].includes(type) ? Number(value) : BigInt(value);

test('time tag defaults and setters retain actual C# limits, exact argument errors, diagnostics and wire output', () => {
  const cases = vectors.filter(v => v.kind === 'timeTagSetterBehavior'); assert.equal(cases.length, 113);
  for (const v of cases) {
    const tag = create(v.type, v.input !== null); let setterError;
    try { if (v.input !== null) tag[v.property[0].toLowerCase() + v.property.slice(1)] = scalar(v.type, v.input); }
    catch (failure) { setterError = failure; }
    assert.deepEqual({ setterError: fault(setterError), state: capture(tag, v.type) },
      { setterError: v.setterError, state: v.state }, `${v.type}/${v.property}/${v.input}`);
  }
});

test('time tag reads retain actual C# type/error routing, range failures and previous read/write/value state', () => {
  const cases = vectors.filter(v => v.kind === 'timeTagReadBehavior'); assert.equal(cases.length, 666);
  const types = { Time: 'ValueDInt', LTime: 'ValueTimespan', LTOD: 'ValueULInt', LDT: 'ValueTimestamp', TimeOfDay: 'ValueUDInt', S5Time: 'ValueWord' };
  for (const v of cases) {
    const tag = create(v.type), value = v.input === 'nullObject' ? null : v.input === 'wrongType' ? new driver.ValueWString('wrong')
      : new driver[types[v.type]](scalar(v.type, v.input), v.flags);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag, v.type) },
      { readError: v.readError, state: v.state }, `${v.type}/${v.input}/${v.flags}/${v.errorCode}`);
  }
});

test('S5TIME retains actual C# state, errors, writes and diagnostics for all 65536 words with default and seeded fields', () => {
  const cases = vectors.filter(v => v.kind === 's5TimeAllWords'); assert.equal(cases.length, 2);
  for (const v of cases) {
    assert.equal(v.rowCount, 65536); assert.equal(v.rowSize, 12);
    const rows = Buffer.from(v.rows, 'base64'); assert.equal(rows.length, v.rowCount * v.rowSize);
    const diagnostics = createHash('sha256'), prefix = Buffer.alloc(4);
    for (let raw = 0; raw < v.rowCount; raw++) {
      const tag = create('S5Time', v.initial); let readError;
      try { tag.processReadResult(new driver.ValueWord(raw), 0n); } catch (failure) { readError = failure; }
      const offset = raw * v.rowSize, writer = new driver.Writer().u8(99), length = tag.getWriteValue().serialize(writer);
      assert.equal(tag.timeValue, rows.readUInt16LE(offset), `${v.initial}/${raw}/value`);
      assert.equal(tag.timeBase, rows.readUInt16LE(offset + 2), `${v.initial}/${raw}/base`);
      assert.equal(tag.quality, rows.readInt16LE(offset + 4), `${v.initial}/${raw}/quality`);
      assert.equal(tag.lastReadError, 0n); assert.equal(tag.lastWriteError, 77n); assert.equal(length, 4);
      assert.deepEqual(fault(readError), v.faults[rows[offset + 6]], `${v.initial}/${raw}/fault`);
      assert.deepEqual(writer.build(), rows.subarray(offset + 7, offset + 12), `${v.initial}/${raw}/write`);
      const text = Buffer.from(tag.toString(), 'utf8'); prefix.writeInt32LE(text.length);
      diagnostics.update(prefix); diagnostics.update(text);
    }
    assert.equal(diagnostics.digest('hex'), v.diagnosticsSha256, `${v.initial}/all diagnostics`);
  }
});
