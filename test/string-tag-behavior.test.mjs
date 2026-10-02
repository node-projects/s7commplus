import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagString, PlcTagStringArray, ItemAddress, ValueUSInt, ValueUSIntArray, Writer } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
  .concat(JSON.parse(readFileSync(new URL('./framework-string-tag-vectors.json', import.meta.url))).vectors.map(v => ({ ...v, framework: true })));
const text = units => units === null ? null : String.fromCharCode(...units);
const units = text => text === null ? null : text.split('').map(character => character.charCodeAt(0));
const fault = error => error ? { type: error.name, message: error.message, parameter: error.paramName ?? null } : null;
// Native diagnostics follow modern CLR English formatting. Framework fixtures
// retain their raw messages; compare the same names/parameters and normalize
// only its older argument-message formatting and null-string resource text.
function expected(value, framework) {
  if (!framework || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(item => expected(item, framework));
  if ('type' in value && 'message' in value && value.parameter !== null) {
    const suffix = '\r\nParameter name: ' + value.parameter;
    let message = value.message.endsWith(suffix) ? value.message.slice(0, -suffix.length) + ` (Parameter '${value.parameter}')` : value.message;
    if (value.type === 'ArgumentNullException' && value.parameter === 's') message = "Value cannot be null. (Parameter 's')";
    return { ...value, message };
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, expected(item, framework)]));
}
function create(v, initial = true) {
  const tag = v.type === 'scalar' ? new PlcTagString('Test', new ItemAddress(), 123, v.maximum)
    : new PlcTagStringArray('Test', new ItemAddress(), 123, v.maximum);
  if (initial) tag.value = v.type === 'scalar' ? v.maximum === 0 ? '' : 'x' : [v.maximum === 0 ? '' : 'x'];
  tag.setStringEncoding(v.encoding); tag.quality = 0x80; tag.lastReadError = 55n;
  return tag;
}
function capture(tag, type) {
  const value = type === 'scalar' ? units(tag.value) : tag.value?.map(units) ?? null;
  let length = null, writeError, diagnosticError, diagnostic = null;
  const writer = new Writer().u8(99);
  try { length = tag.getWriteValue().serialize(writer); } catch (error) { writeError = error; }
  try { diagnostic = units(tag.toString()); } catch (error) { diagnosticError = error; }
  return { value, quality: tag.quality, lastReadError: tag.lastReadError.toString(), length,
    encoded: writer.build().toString('hex'), writeError: fault(writeError), diagnostic, diagnosticError: fault(diagnosticError) };
}

test('public STRING setters and writes retain C# null checks, shared arrays, fixed storage and exact failure order', () => {
  const cases = vectors.filter(v => v.kind === 'stringTagBehavior'); assert.equal(cases.length, 1700);
  for (const v of cases) {
    const tag = create(v, v.mode !== 'default'), input = v.inputs?.map(text) ?? null;
    let setterError;
    try {
      if (v.mode !== 'default') tag.value = v.type === 'scalar' ? text(v.input) : input;
      if (v.mode === 'mutationNull') input[0] = null;
      if (v.mode === 'mutationTooLong') input[0] = 'x'.repeat(v.maximum + 1);
    } catch (error) { setterError = error; }
    assert.deepEqual({ sameInput: v.type === 'array' ? tag.value === input : null, setterError: fault(setterError), state: capture(tag, v.type) },
      expected({ sameInput: v.sameInput, setterError: v.setterError, state: v.state }, v.framework), `${v.type}/${v.maximum}/${v.encoding}/${v.mode}`);
  }
});

test('public STRING reads retain C# header accesses, decoding, setter order and state at every payload prefix', () => {
  const cases = vectors.filter(v => v.kind === 'stringTagReadBehavior'); assert.equal(cases.length, 8772);
  for (const v of cases) {
    const tag = create(v);
    const value = v.mode === 'nullObject' ? null : v.mode === 'wrongType' ? new ValueUSInt(1) : new ValueUSIntArray(v.bytes);
    let readError;
    try { tag.processReadResult(value, BigInt(v.errorCode)); } catch (error) { readError = error; }
    assert.deepEqual({ readError: fault(readError), state: capture(tag, v.type) }, expected({ readError: v.readError, state: v.state }, v.framework),
      `${v.type}/${v.maximum}/${v.encoding}/${v.mode}/${JSON.stringify(v.bytes)}/${v.errorCode}`);
  }
});
