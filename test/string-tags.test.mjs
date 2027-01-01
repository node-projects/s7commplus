import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PlcTagString, PlcTagStringArray, PlcTagChar, ValueUSIntArray, ValueUSInt, ItemAddress, Writer } from '../dist/index.js';
test('encoding lookup remains deferred and preserves tag state on failure like C#', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tagEncodingLookup');
  assert.equal(vectors.length, 24);
  for (const v of vectors) {
    const tag = v.type === 'char' ? new PlcTagChar('Test', new ItemAddress(), 123)
      : v.type === 'string' ? new PlcTagString('Test', new ItemAddress(), 123, 4)
      : new PlcTagStringArray('Test', new ItemAddress(), 123, 4);
    const wire = v.type === 'char' ? new ValueUSInt(65) : new ValueUSIntArray([4, 1, 65, 0, 0, 0]);
    tag.processReadResult(wire, 0n);
    assert.equal(v.setterError, null);
    if (v.type === 'char') tag.setCharEncoding(v.name); else tag.setStringEncoding(v.name);
    for (const [operation, error] of [[() => tag.getWriteValue(), v.writeError], [() => tag.processReadResult(wire, 0n), v.readError]]) {
      if (error) assert.throws(operation, error === 'ArgumentNullException' ? TypeError : RangeError);
      else assert.doesNotThrow(operation);
    }
    assert.equal(tag.quality, v.quality);
    assert.equal(tag.lastReadError.toString(), v.lastReadError);
    assert.equal(tag.toString(), v.diagnostic);
  }
});
test('STRING and CHAR match C# encoded storage limits, substitution and round-trip validation', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => ['stringTag', 'charTag'].includes(v.kind));
  assert.equal(vectors.length, 72);
  for (const v of vectors) {
    if (v.kind === 'charTag') {
      const tag = new PlcTagChar('Test', new ItemAddress(), 123); tag.setCharEncoding(v.encoding);
      if (v.threw) assert.throws(() => { tag.value = String.fromCharCode(v.unit); }); else tag.value = String.fromCharCode(v.unit);
      assert.equal(tag.value.charCodeAt(0), v.stored); assert.equal(tag.getWriteValue().getValue(), v.encoded);
    } else {
      const tag = new PlcTagString('Test', new ItemAddress(), 123, 8); tag.setStringEncoding(v.encoding);
      if (v.threw) assert.throws(() => { tag.value = v.text; }, { name: 'ArgumentOutOfRangeException' });
      else { tag.value = v.text; const wire = tag.getWriteValue(), writer = new Writer(); wire.serialize(writer); assert.equal(writer.build().toString('hex'), v.hex); tag.processReadResult(wire, 0n); }
      assert.equal(tag.value, v.value); assert.equal(tag.quality, v.quality); assert.equal(tag.toString(), v.diagnostic);
    }
  }
});

test('STRING arrays match C# fixed storage, per-element encoding and malformed reads', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => ['stringArrayTag', 'stringArrayRead'].includes(v.kind));
  assert.equal(vectors.length, 41);
  for (const v of vectors) {
    const tag = new PlcTagStringArray('Test', new ItemAddress(), 123, 8);
    if (v.kind === 'stringArrayTag') {
      tag.setStringEncoding(v.encoding);
      if (v.setterThrew) assert.throws(() => { tag.value = v.texts; }, { name: 'ArgumentOutOfRangeException' });
      else {
        tag.value = v.texts;
        const wire = tag.getWriteValue(), writer = new Writer(); wire.serialize(writer);
        assert.equal(writer.build().toString('hex'), v.hex);
        if (v.readThrew) assert.throws(() => tag.processReadResult(wire, 0n)); else tag.processReadResult(wire, 0n);
      }
    } else {
      tag.value = ['old'];
      if (v.threw) assert.throws(() => tag.processReadResult(new ValueUSIntArray(v.bytes), 0n));
      else tag.processReadResult(new ValueUSIntArray(v.bytes), 0n);
    }
    assert.deepEqual(tag.value, v.value); assert.equal(tag.quality, v.quality);
    if (v.setterThrew) assert.throws(() => tag.toString()); else assert.equal(tag.toString(), v.diagnostic);
  }
});

test('all C# single-byte encodings integrate with scalar STRING, arrays and strict CHAR values', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => ['codePageStringTag', 'codePageStringArrayTag', 'codePageCharTag'].includes(v.kind));
  assert.equal(vectors.length, 285);
  for (const vector of vectors) {
    if (vector.kind === 'codePageCharTag') {
      const tag = new PlcTagChar('Test', new ItemAddress(), 123); tag.setCharEncoding(vector.name);
      if (vector.threw) assert.throws(() => { tag.value = '€'; }); else tag.value = '€';
      assert.equal(tag.value.charCodeAt(0), vector.value, vector.name); assert.equal(tag.getWriteValue().getValue(), vector.encoded, vector.name);
      continue;
    }
    const scalar = vector.kind === 'codePageStringTag';
    const tag = scalar ? new PlcTagString('Test', new ItemAddress(), 123, 32) : new PlcTagStringArray('Test', new ItemAddress(), 123, 8);
    tag.setStringEncoding(vector.name); tag.value = scalar ? 'Grüße ΩЖאع€' : ['A', 'Grüße', 'ΩЖאع€'];
    const wire = tag.getWriteValue(), writer = new Writer(); wire.serialize(writer);
    assert.equal(writer.build().toString('hex'), vector.hex, vector.name); tag.processReadResult(wire, 0n);
    assert.deepEqual(tag.value, vector.value, vector.name); assert.equal(tag.quality, vector.quality, vector.name);
    assert.equal(tag.toString(), vector.diagnostic, vector.name);
  }
});

test('STRING arrays retain references, validate assignments and support scalar aggregates', () => {
  const tag = new PlcTagStringArray('Test', new ItemAddress(), 123, 4);
  assert.equal(tag.value, null); assert.throws(() => tag.getWriteValue()); assert.throws(() => tag.toString());
  const values = ['one', 'two']; tag.value = values; assert.equal(tag.value, values);
  for (const invalid of [null, [null], ['large']]) assert.throws(() => { tag.value = invalid; });
  assert.equal(tag.value, values);
  tag.processReadResult(null, 7n); assert.equal(tag.lastReadError, 7n); assert.equal(tag.quality, 0); assert.equal(tag.value, values);
  tag.processReadResult(new ValueUSInt(0), 0n); assert.equal(tag.quality, 0); assert.equal(tag.value, values);
  const elements = values.map((value, index) => { const t = new PlcTagString(String(index), new ItemAddress(), 123, 4); t.value = value; return t; });
  tag.setAggregateElements(elements); tag.completeAggregateRead(0n); assert.deepEqual(tag.value, values); assert.equal(tag.quality, 0xc0);
  tag.value = ['A', 'B']; tag.prepareAggregateWrite(); assert.deepEqual(elements.map(t => t.value), ['A', 'B']);
});
