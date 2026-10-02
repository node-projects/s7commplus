import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagChar, ItemAddress, ValueUSInt, ValueByte, Writer } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
  .concat(JSON.parse(readFileSync(new URL('./framework-string-tag-vectors.json', import.meta.url))).vectors.map(v => ({ ...v, framework: true })));
const units = value => value.split('').map(character => character.charCodeAt(0));
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
// Preserve raw Framework fixtures, using the same modern English diagnostic
// formatting policy as STRING. Error types and parameters remain unchanged.
function expectedFault(error, framework) {
  if (!framework || !error || error.parameter === null) return error;
  const suffix = '\r\nParameter name: ' + error.parameter;
  return { ...error, message: error.message.endsWith(suffix)
    ? error.message.slice(0, -suffix.length) + ` (Parameter '${error.parameter}')` : error.message };
}
function create(encoding, initial) {
  const tag = new PlcTagChar('Test', new ItemAddress(), 123);
  if (initial) tag.value = 'A';
  tag.setCharEncoding(encoding); tag.quality = 0x80; tag.lastReadError = 55n;
  return tag;
}
function capture(tag) {
  const writer = new Writer().u8(99); let length = null, writeError;
  try { length = tag.getWriteValue().serialize(writer); } catch (failure) { writeError = failure; }
  return { value: tag.value.charCodeAt(0), quality: tag.quality, lastReadError: tag.lastReadError.toString(),
    length, encoded: writer.build().toString('hex'), writeError: fault(writeError), diagnostic: units(tag.toString()) };
}
const state = v => ({ ...v.state, writeError: expectedFault(v.state.writeError, v.framework) });

test('CHAR setters and writes retain actual modern/Framework C# encoding, indexed fallback and byte-fit errors', () => {
  const cases = vectors.filter(v => v.kind === 'charTagBehavior'); assert.equal(cases.length, 5940);
  assert.equal(cases.filter(v => v.framework).length, 270);
  for (const v of cases) {
    const tag = create(v.encoding, v.input !== -1); let setterError;
    try { if (v.input !== -1) tag.value = String.fromCharCode(v.input); } catch (failure) { setterError = failure; }
    assert.deepEqual({ setterError: fault(setterError), state: capture(tag) },
      { setterError: expectedFault(v.setterError, v.framework), state: state(v) }, `${v.encoding}/${v.input}/${!!v.framework}`);
  }
});

test('CHAR reads retain actual modern/Framework C# lookup, decoded indexing, setter checks and retained state', () => {
  const cases = vectors.filter(v => v.kind === 'charTagReadBehavior'); assert.equal(cases.length, 17028);
  assert.equal(cases.filter(v => v.framework).length, 774);
  for (const v of cases) {
    const tag = create(v.encoding, true);
    const value = v.input === -2 ? null : v.input === -1 ? new ValueByte(65) : new ValueUSInt(v.input);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag) },
      { readError: expectedFault(v.readError, v.framework), state: state(v) }, `${v.encoding}/${v.input}/${v.errorCode}/${!!v.framework}`);
  }
});

test('CHAR encoding changes retain C# deferred validation and first encoded byte without repeating setter constraints', () => {
  const cases = vectors.filter(v => v.kind === 'charTagEncodingChange'); assert.equal(cases.length, 1320);
  assert.equal(cases.filter(v => v.framework).length, 60);
  for (const v of cases) {
    const tag = create(v.sourceEncoding, true); let setterError, encodingError;
    try { tag.value = String.fromCharCode(v.input); } catch (failure) { setterError = failure; }
    try { tag.setCharEncoding(v.encoding); } catch (failure) { encodingError = failure; }
    assert.deepEqual({ setterError: fault(setterError), encodingError: fault(encodingError), state: capture(tag) },
      { setterError: expectedFault(v.setterError, v.framework), encodingError: expectedFault(v.encodingError, v.framework), state: state(v) },
      `${v.sourceEncoding}/${v.encoding}/${v.input}/${!!v.framework}`);
  }
});
