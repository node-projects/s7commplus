import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { EOL } from 'node:os';
import { PlcTagWString, ItemAddress, ValueUInt, ValueUIntArray, ValueWordArray, Writer } from '../dist/index.js';
import { blockCopyUInt16 } from '../dist/internal/clr-buffer.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const text = units => units === null ? null : String.fromCharCode(...units);
const units = value => value === null ? null : value.length <= 1024
  ? value.split('').map(character => character.charCodeAt(0))
  : { length: value.length, sha256: hash(Buffer.from(value, 'utf16le')) };
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
const localFault = error => error ? { ...error, message: error.message.replace(/\r?\n/g, EOL) } : null;
function create(maximum, initial = true) {
  const tag = new PlcTagWString('Test', new ItemAddress(), 123, maximum);
  if (initial) tag.value = maximum === 0 ? '' : 'x';
  tag.quality = 0x80; tag.lastReadError = 55n;
  return tag;
}
function capture(tag) {
  const writer = new Writer().u8(99); let length = null, writeError;
  try { length = tag.getWriteValue().serialize(writer); } catch (failure) { writeError = failure; }
  const bytes = writer.build();
  return { value: units(tag.value), quality: tag.quality, lastReadError: tag.lastReadError.toString(),
    length, encoded: bytes.length <= 4096 ? bytes.toString('hex') : { length: bytes.length, sha256: hash(bytes) },
    writeError: fault(writeError), diagnostic: units(tag.toString()) };
}

test('WSTRING setters and writes retain actual C# null errors, UTF16 units, UInt16 limits and previous state', () => {
  const cases = vectors.filter(v => v.kind === 'wideStringBehavior'); assert.equal(cases.length, 96);
  for (const v of cases) {
    const tag = create(v.maximum, v.mode !== 'default');
    const input = v.inputRecipe ? String.fromCharCode(v.inputRecipe.unit).repeat(v.inputRecipe.count) : text(v.input);
    let setterError;
    try { if (v.mode !== 'default') tag.value = input; } catch (failure) { setterError = failure; }
    assert.deepEqual({ setterError: fault(setterError), state: capture(tag) },
      { setterError: v.setterError, state: v.state }, `${v.maximum}/${v.mode}`);
  }
});

test('WSTRING reads retain indexed headers, UInt16 block-copy checks, Unicode decoding and C# quality/error state', () => {
  const cases = vectors.filter(v => v.kind === 'wideStringReadBehavior'); assert.equal(cases.length, 2754);
  for (const v of cases) {
    const tag = create(v.maximum);
    const words = v.wordRecipe ? [...v.wordRecipe.header, ...new Array(v.wordRecipe.count).fill(v.wordRecipe.unit)] : v.words;
    const value = v.mode === 'nullObject' ? null : v.mode === 'wrongType' ? new ValueUInt(65)
      : v.mode === 'wrongArrayType' ? new ValueWordArray(words) : new ValueUIntArray(words, v.flags);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (failure) { readError = failure; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag) },
      { readError: v.readError, state: v.state }, `${v.maximum}/${v.mode}/${v.flags}/${words?.length}/${v.errorCode}`);
  }
});

test('native UInt16 block copy retains actual CLR byte offsets, validation order and unchanged buffers on failure', () => {
  const cases = vectors.filter(v => v.kind === 'clrUInt16BlockCopy'); assert.equal(cases.length, 3136);
  for (const v of cases) {
    const source = v.sourceMode === 'null' ? null : v.sourceMode === 'empty' ? [] : v.sourceMode === 'one' ? [0x1234] : [0x1234, 0xabcd, 0xfeff];
    const destination = v.destinationLength < 0 ? null : Buffer.alloc(v.destinationLength, 0x99);
    let error;
    try { blockCopyUInt16(source, v.sourceOffset, destination, v.destinationOffset, v.count); }
    catch (failure) { error = failure; }
    assert.deepEqual({ fault: fault(error), destination: destination?.toString('hex') ?? null },
      { fault: localFault(v.fault), destination: v.destination },
      `${v.sourceMode}/${v.destinationLength}/${v.sourceOffset}/${v.destinationOffset}/${v.count}`);
    if (v.fault?.type === 'ArgumentOutOfRangeException') assert.equal(error.actualValue, -1);
  }
});
