import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { createClrDateTime } from '../dist/internal/clr-date-time.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const seed = createClrDateTime(2001, 2, 3, 4, 5, 6) + 7890123n;
const validDtl = [0x07, 0xe8, 2, 29, 7, 12, 34, 56, 0x07, 0x5b, 0xcd, 0x15];
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
function cases(kind, length) { const list = vectors.filter(v => v.kind === kind); assert.equal(list.length, length); return list; }
function create(type, initial = true) {
  const tag = new driver['PlcTag' + type]('Test', new driver.ItemAddress(), 123);
  if (initial) {
    if (type === 'DTL') { tag.value = seed; tag.valueNanosecond = 123456789; tag.dtlInterfaceTimestamp = 42n; }
    else {
      tag.value = [seed];
      if (type === 'DTLArray') { tag.valueNanosecond = [123456789]; tag.dtlInterfaceTimestamps = [42n]; }
    }
  }
  tag.quality = 0x80; tag.lastReadError = 55n; tag.lastWriteError = 77n;
  return tag;
}
function state(tag) {
  const common = { quality: tag.quality, lastReadError: tag.lastReadError.toString(), lastWriteError: tag.lastWriteError.toString() };
  if (tag instanceof driver.PlcTagDTL) return { ticks: tag.value.toString(), ns: tag.valueNanosecond, timestamp: tag.dtlInterfaceTimestamp.toString(), ...common };
  if (tag instanceof driver.PlcTagDTLArray) return { ticks: tag.value.map(String), ns: [...tag.valueNanosecond], timestamps: tag.dtlInterfaceTimestamps.map(String), ...common };
  return { ticks: tag.value.map(String), ...common };
}
function capture(tag) {
  const before = state(tag), writer = new driver.Writer().u8(99); let length = null, writeError, diagnosticError, diagnostic = null;
  try { length = tag.getWriteValue().serialize(writer); } catch (failure) { writeError = failure; }
  try { diagnostic = tag.toString(); } catch (failure) { diagnosticError = failure; }
  return { before, after: state(tag), length, encoded: writer.build().toString('hex'), writeError: fault(writeError), diagnostic, diagnosticError: fault(diagnosticError) };
}
function dtlValue(mode, bytes, timestamp, flags) {
  if (mode === 'nullObject') return null;
  if (mode === 'wrongType') return new driver.ValueByteArray(bytes, flags);
  const value = new driver.ValueStruct(mode === 'wrongId' ? 42 : 0x02000043, flags);
  value.packedStructInterfaceTimestamp = timestamp;
  if (mode !== 'missing') value.addStructElement(0x02000043, mode === 'nullElement' ? null : mode === 'wrongElement'
    ? new driver.ValueUSIntArray(bytes) : new driver.ValueByteArray(bytes));
  return value;
}

test('DTL setters preserve actual C# tick/nanosecond bounds, exact arguments and independent failure state', () => {
  for (const v of cases('dtlSetterBehavior', 80)) {
    const tag = create('DTL', v.ticks !== null); let valueError, nsError;
    try { if (v.ticks !== null) tag.value = BigInt(v.ticks); } catch (failure) { valueError = failure; }
    try { if (v.ticks !== null) tag.valueNanosecond = v.ns; } catch (failure) { nsError = failure; }
    assert.deepEqual({ valueError: fault(valueError), nsError: fault(nsError), state: capture(tag) },
      { valueError: v.valueError, nsError: v.nsError, state: v.state }, `${v.ticks}/${v.ns}`);
  }
});

test('DTL reads preserve C# field order, partial timestamp/nanosecond state, indexed/calendar failures and exact output', () => {
  for (const v of cases('dtlReadBehavior', 9435)) {
    const tag = create('DTL'); let readError;
    try { tag.processReadResult(dtlValue(v.mode, v.bytes, BigInt(v.timestamp), v.flags), BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag) }, { readError: v.readError, state: v.state },
      `${v.mode}/${JSON.stringify(v.bytes)}/${v.errorCode}`);
  }
});

test('date array assignments preserve actual C# shared ownership, deferred mutated-date writes and setter diagnostics', () => {
  for (const v of cases('dateArrayAssignmentBehavior', 36)) {
    const tag = create(v.type), caller = v.ticks?.map(BigInt) ?? null; let assignmentError, shares = false;
    try { tag.value = caller; shares = tag.value === caller; } catch (failure) { assignmentError = failure; }
    if (v.mutate && caller?.length > 0) caller[0] = 1n;
    assert.deepEqual({ shares, assignmentError: fault(assignmentError), state: capture(tag) },
      { shares: v.shares, assignmentError: v.assignmentError, state: v.state }, `${v.type}/${v.ticks}/${v.mutate}`);
  }
});

test('DTL array null setters retain exact C# argument diagnostics and old arrays', () => {
  for (const v of cases('dtlArrayNullSetterBehavior', 3)) {
    const tag = create('DTLArray'), property = { Value: 'value', ValueNanosecond: 'valueNanosecond', DTLInterfaceTimestamps: 'dtlInterfaceTimestamps' }[v.property];
    let error;
    try { tag[property] = null; } catch (failure) { error = failure; }
    assert.deepEqual({ error: fault(error), state: capture(tag) }, { error: v.error, state: v.state }, v.property);
  }
});

test('DATE_AND_TIME arrays preserve C# local conversion before final range validation and retained parent arrays', () => {
  for (const v of cases('dateArrayReadBehavior', 6468)) {
    const tag = create('DateAndTimeArray'), previous = tag.value; let readError;
    const value = v.mode === 'nullObject' ? null : v.mode === 'wrongType' ? new driver.ValueByteArray(v.bytes) : new driver.ValueUSIntArray(v.bytes);
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ retains: tag.value === previous, readError: fault(readError), state: capture(tag) },
      { retains: v.retains, readError: v.readError, state: v.state }, `${v.mode}/${JSON.stringify(v.bytes)}/${v.errorCode}`);
  }
});

test('DTL array direct reads preserve C# failure position, collection replacement, empty fallback and companion state', () => {
  for (const v of cases('dtlArrayReadBehavior', 126)) {
    const tag = create('DTLArray'), previous = [tag.value, tag.valueNanosecond, tag.dtlInterfaceTimestamps];
    const frames = [];
    for (let index = 0; index < 3; index++) {
      let bytes = [...validDtl], mode = 'bytes';
      if (index === v.position) {
        if (v.mode === 'nullArrayElement') { frames.push(null); continue; }
        if (v.mode === 'nullBytes') bytes = null;
        else if (v.mode === 'short') bytes = bytes.slice(0, 11);
        else if (v.mode === 'badNs') bytes[8] = 255;
        else if (v.mode === 'badDate') bytes[2] = 0;
        else if (['wrongId', 'wrongElement', 'missing', 'nullElement'].includes(v.mode)) mode = v.mode;
      }
      frames.push(dtlValue(mode, bytes, BigInt(100 + index), 128));
    }
    const value = v.mode === 'nullObject' ? null : v.mode === 'wrongType' ? new driver.ValueUSIntArray(null)
      : new driver.ValueStructArray(v.mode === 'nullArray' ? null : v.mode === 'empty' ? [] : frames);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    const retains = [tag.value, tag.valueNanosecond, tag.dtlInterfaceTimestamps].map((item, i) => item === previous[i]);
    assert.deepEqual({ retains, readError: fault(readError), state: capture(tag) },
      { retains: v.retains, readError: v.readError, state: v.state }, `${v.mode}/${v.position}/${v.errorCode}`);
  }
});

test('DTL companion normalization and writes preserve actual C# mutation, validation order and shared input arrays', () => {
  for (const v of cases('dtlCompanionWriteBehavior', 144)) {
    const tag = create('DTLArray', false), dates = new Array(v.count).fill(seed), nanos = new Array(v.nsCount).fill(123456789),
      stamps = Array.from({ length: v.stampCount }, (_, i) => i === 0 ? 0xffffffffffffffffn : BigInt(i));
    if (v.count > 0 && v.mode === 'badDate') dates[v.count - 1] = 0n;
    if (v.nsCount > 0 && v.mode === 'badNs') nanos[v.nsCount - 1] = 0xffffffff;
    tag.value = dates; tag.valueNanosecond = nanos; tag.dtlInterfaceTimestamps = stamps;
    const result = capture(tag), shares = [tag.value === dates, tag.valueNanosecond === nanos, tag.dtlInterfaceTimestamps === stamps];
    assert.deepEqual({ state: result, shares }, { state: v.state, shares: v.shares }, `${v.count}/${v.nsCount}/${v.stampCount}/${v.mode}`);
  }
});
