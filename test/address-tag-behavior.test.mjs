import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagPointer, PlcTagAny, ItemAddress, ValueByteArray, ValueUSIntArray, Writer } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
function create(type) {
  const Tag = type === 'Pointer' ? PlcTagPointer : PlcTagAny;
  const tag = new Tag('Test', new ItemAddress(), 123);
  tag.quality = 0x80; tag.lastReadError = 55n;
  return tag;
}
function capture(tag) {
  const writer = new Writer().u8(99); let length = null, writeRetainsValue = null, writeError, diagnosticError, diagnostic = null;
  try {
    const value = tag.getWriteValue(); writeRetainsValue = value.getValue() === tag.value;
    length = value.serialize(writer);
  } catch (failure) { writeError = failure; }
  try { diagnostic = tag.toString(); } catch (failure) { diagnosticError = failure; }
  return { value: tag.value, quality: tag.quality, lastReadError: tag.lastReadError.toString(),
    length, writeRetainsValue, encoded: writer.build().toString('hex'), writeError: fault(writeError),
    diagnostic, diagnosticError: fault(diagnosticError) };
}

test('POINTER and ANY preserve C# default/null/short/shared inputs and indexed diagnostic failures', () => {
  const cases = vectors.filter(v => v.kind === 'addressTagBehavior'); assert.equal(cases.length, 120);
  for (const v of cases) {
    const tag = create(v.type);
    const input = v.length < 0 ? null : Array.from({ length: v.length }, (_, index) => (v.seed + index * 31) & 255);
    if (v.length !== -2) tag.value = input;
    if (input?.length) input[0] = 66;
    assert.deepEqual({ sharesInput: tag.value === input, state: capture(tag) },
      { sharesInput: v.sharesInput, state: v.state }, `${v.type}/${v.length}/${v.seed}`);
  }
});

test('POINTER and ANY reads retain C# protocol-array ownership, type/error routing and partial diagnostics', () => {
  const cases = vectors.filter(v => v.kind === 'addressTagReadBehavior'); assert.equal(cases.length, 990);
  for (const v of cases) {
    const tag = create(v.type), protocol = ['nullObject', 'wrongType'].includes(v.mode) ? null : new ValueUSIntArray(v.bytes, v.flags);
    const value = v.mode === 'nullObject' ? null : v.mode === 'wrongType' ? new ValueByteArray([65]) : protocol;
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    const sharesProtocol = protocol ? tag.value === protocol.getValue() : null;
    if (protocol?.getValue()?.length) protocol.getValue()[0] = 66;
    assert.deepEqual({ sharesProtocol, readError: fault(readError), state: capture(tag) },
      { sharesProtocol: v.sharesProtocol, readError: v.readError, state: v.state },
      `${v.type}/${v.mode}/${v.flags}/${v.bytes?.length}/${v.errorCode}`);
  }
});
