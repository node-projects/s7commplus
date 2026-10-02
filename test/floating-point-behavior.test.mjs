import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as d from '../dist/index.js';
import { appendNumberPreservingNaN } from '../dist/internal/number-array.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_FLOATING_POINT_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null };
function number(type, bits) {
  const reader = new d.Reader(Buffer.from(bits, 'hex'));
  return type === 'Real' ? d.S7p.decodeFloat(reader).value : d.S7p.decodeDouble(reader).value;
}
function bits(type, value) {
  const output = new d.Writer();
  if (type === 'Real') d.S7p.encodeFloat(output, value); else d.S7p.encodeDouble(output, value);
  return output.build().toString('hex');
}
function diagnostic(value) {
  try { return { value: value.toString(), error: null }; }
  catch (error) { return { value: null, error: fault(error) }; }
}
function wire(value) {
  const bytes = new d.Writer().u8(99); let length = null, error = null;
  try { length = value.serialize(bytes); } catch (failure) { error = fault(failure); }
  return { length, hex: bytes.build().toString('hex'), error };
}
function tag(type, value) {
  return { bits: Array.isArray(value.value) ? value.value.map(item => bits(type, item)) : value.value === null ? null : bits(type, value.value),
    quality: value.quality, lastReadError: value.lastReadError.toString(), lastWriteError: value.lastWriteError.toString(),
    diagnostic: diagnostic(value), write: wire(value.getWriteValue()) };
}
function source(type, count) {
  if (count < 0) return null;
  const result = [];
  for (let index = 0; index < count; index++) appendNumberPreservingNaN(result, index === 0
    ? number(type, type === 'Real' ? '7f800001' : '7ff0000000000001') : index === 1 ? (type === 'Real' ? Math.fround(0.1) : 0.1) : -0);
  return result;
}
function* bulkBits(type) {
  const single = type === 'Real';
  const fractions = single ? [0n, 1n, 2n, 0x3fffffn, 0x400000n, 0x400001n, 0x7ffffen, 0x7fffffn]
    : [0n, 1n, 2n, 0x7ffffffffffffn, 0x8000000000000n, 0x8000000000001n, 0xffffffffffffen, 0xfffffffffffffn];
  const shift = single ? 23n : 52n, signs = single ? [0n, 0x80000000n] : [0n, 0x8000000000000000n];
  const hex = value => value.toString(16).padStart(single ? 8 : 16, '0');
  for (const sign of signs) for (let exponent = 0n; exponent < (single ? 256n : 2048n); exponent++)
    for (const fraction of fractions) yield hex(sign | exponent << shift | fraction);
  let state = 0x123456789abcdef0n;
  for (let index = 0; index < 4096; index++) {
    state = BigInt.asUintN(64, state ^ state << 13n); state ^= state >> 7n; state = BigInt.asUintN(64, state ^ state << 17n);
    yield hex(single ? state & 0xffffffffn : state);
  }
}

test('45056 actual C# float/double patterns compare complete value/tag diagnostics, stored bits and wire bytes', () => {
  const cases = vectors.filter(v => v.kind === 'floatingPointBulk'); assert.equal(cases.length, 2);
  assert.equal(cases.reduce((count, value) => count + value.count, 0), 45056);
  for (const v of cases) {
    const hashes = Object.fromEntries(Object.keys(v.hashes).map(name => [name, createHash('sha256')])); let count = 0;
    const add = (name, value) => hashes[name].update(value + '\n');
    const encoded = value => { const bytes = new d.Writer(); value.serialize(bytes); return bytes.build().toString('hex'); };
    for (const pattern of bulkBits(v.type)) {
      const input = number(v.type, pattern), scalar = new d['Value' + v.type](input, 128), values = [];
      appendNumberPreservingNaN(values, input); appendNumberPreservingNaN(values, input);
      const array = new d['Value' + v.type + 'Array'](values, 144), publicTag = new d['PlcTag' + v.type]('Float', new d.ItemAddress(), 123);
      publicTag.value = input; publicTag.quality = 128;
      if (v.diagnostics) assert.equal(scalar.toString(), v.diagnostics[count], `${v.type}/${pattern}`);
      add('storedBits', bits(v.type, scalar.getValue()) + ':' + bits(v.type, publicTag.value));
      add('scalarDiagnostic', scalar.toString()); add('arrayDiagnostic', array.toString()); add('tagSetDiagnostic', publicTag.toString());
      publicTag.processReadResult(scalar, 0n); add('tagReadDiagnostic', publicTag.toString());
      add('scalarWire', encoded(scalar)); add('arrayWire', encoded(array)); add('tagWire', encoded(publicTag.getWriteValue())); count++;
    }
    assert.equal(count, v.count, v.type);
    for (const [name, hash] of Object.entries(hashes)) assert.equal(hash.digest('hex'), v.hashes[name], `${v.type}/${name}`);
  }
});

test('float/double scalar reads preserve exact C# diagnostics, faults, bits, error state and serialized writes', () => {
  const cases = vectors.filter(v => v.kind === 'floatingPointScalarBehavior'); assert.equal(cases.length, 88);
  for (const v of cases) {
    const scalar = new d['Value' + v.type](number(v.type, v.bits), v.flags);
    const publicTag = new d['PlcTag' + v.type]('Float', new d.ItemAddress(), 123); publicTag.value = 7;
    publicTag.quality = 128; publicTag.lastReadError = 55n; publicTag.lastWriteError = 77n;
    const errors = [], states = [];
    for (const mode of ['read', 'itemError', 'wrongType', 'nullRead']) {
      let error = null;
      try { publicTag.processReadResult(mode === 'wrongType' ? new d.ValueDInt(7) : mode === 'nullRead' ? null : scalar, mode === 'itemError' ? 99n : 0n); }
      catch (failure) { error = fault(failure); }
      errors.push(error); states.push(tag(v.type, publicTag));
    }
    assert.deepEqual({ storedBits: bits(v.type, scalar.getValue()), diagnostic: diagnostic(scalar), wire: wire(scalar), errors, states },
      { storedBits: v.storedBits, diagnostic: v.diagnostic, wire: v.wire, errors: v.errors, states: v.states }, `${v.type}/${v.bits}/${v.flags}`);
    // C# scalar storage is private; the compatibility value accessor is read-only.
    assert.throws(() => { scalar.value = 123; }, TypeError);
    assert.equal(bits(v.type, scalar.getValue()), v.storedBits);
  }
});

test('public REAL and LREAL setters preserve C# Single conversion, signed zero, overflow and default quality', () => {
  const cases = vectors.filter(v => v.kind === 'floatingPointSetter'); assert.equal(cases.length, 24);
  for (const v of cases) {
    const value = new d['PlcTag' + v.type]('Float', new d.ItemAddress(), 123); value.value = number('LReal', v.inputBits);
    assert.deepEqual(tag(v.type, value), v.snapshot, `${v.type}/${v.inputBits}`);
  }
});

test('float/double arrays preserve C# constructor copies, mutable getter storage, null faults and complete diagnostics', () => {
  const cases = vectors.filter(v => v.kind === 'floatingPointArrayBehavior'); assert.equal(cases.length, 72);
  for (const v of cases) {
    const input = source(v.type, v.count), value = new d['Value' + v.type + 'Array'](input, v.flags), getter = value.getValue();
    if (v.count > 0) {
      if (v.mutation === 'source') input[0] = v.type === 'Real' ? Math.fround(0.1) : 0.1;
      if (v.mutation === 'getter') getter[0] = 0.1;
    }
    assert.deepEqual({ copied: getter !== null && getter !== input, sameGetter: getter === value.getValue(),
      bits: getter?.map(item => bits(v.type, item)) ?? null, diagnostic: diagnostic(value), wire: wire(value) },
      { copied: v.copied, sameGetter: v.sameGetter, bits: v.bits, diagnostic: v.diagnostic, wire: v.wire }, JSON.stringify([v.type, v.count, v.mutation, v.flags]));
    assert.throws(() => { value.value = []; }, TypeError);
    assert.equal(value.getValue(), getter);
  }
});

test('public REAL-array methods retain C# source/read references, float element stores, faults and copied writes', () => {
  const cases = vectors.filter(v => v.kind === 'floatingPointArrayTag'); assert.equal(cases.length, 18);
  for (const v of cases) {
    const input = source('Real', v.count), value = new d.ValueRealArray(input, 144), publicTag = new d.PlcTagRealArray('Float', new d.ItemAddress(), 123);
    publicTag.value = input; publicTag.quality = 128; publicTag.lastReadError = 55n; publicTag.lastWriteError = 77n; let error = null;
    try {
      if (v.mode === 'source' && v.count > 0) input[0] = 0.1;
      if (['read', 'itemError', 'wrongType', 'nullRead'].includes(v.mode)) publicTag.processReadResult(v.mode === 'wrongType' ? new d.ValueDInt(7) : v.mode === 'nullRead' ? null : value, v.mode === 'itemError' ? 99n : 0n);
    } catch (failure) { error = fault(failure); }
    assert.deepEqual({ retainedSource: publicTag.value === input, retainedRead: publicTag.value === value.getValue(), error, snapshot: tag('Real', publicTag) },
      { retainedSource: v.retainedSource, retainedRead: v.retainedRead, error: v.error, snapshot: v.snapshot }, `${v.count}/${v.mode}`);
  }
  const initial = new d.PlcTagRealArray('Float', new d.ItemAddress(), 123); initial.value[0] = 0.1;
  assert.deepEqual(tag('Real', initial), vectors.find(v => v.kind === 'floatingPointArrayTagDefault').snapshot);
});

test('floating value methods use C# private storage independently of a shadow public value getter', () => {
  const cases = vectors.filter(v => v.kind === 'floatingPointPrivateStorage'); assert.equal(cases.length, 4);
  for (const v of cases) {
    const type = v.type.startsWith('LReal') ? 'LReal' : 'Real', array = v.type.endsWith('Array');
    const Shadow = class extends d['Value' + v.type] {
      get value() { throw Object.assign(new Error('Shadow getter failed.'), { name: 'InvalidOperationException' }); }
    };
    const input = type === 'Real' ? Math.fround(0.1) : 0.1, value = new Shadow(array ? [input] : input);
    const stored = value.getValue();
    assert.deepEqual({ bits: array ? stored.map(item => bits(type, item)) : bits(type, stored), diagnostic: diagnostic(value), wire: wire(value) },
      { bits: v.bits, diagnostic: v.diagnostic, wire: v.wire }, v.type);
    assert.throws(() => value.value, { name: 'InvalidOperationException' });
  }
});
