import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PValue, ValueStructArray, Reader, Writer, Datatype, decodeValue, encodeValue } from '../dist/index.js';
import { toProtocolValue } from '../dist/core/value-conversion.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('deep native structs match C# scalar/array decoding in VLQ and fixed-width modes', () => {
  const cases = vectors.filter(v => v.kind === 'deepStruct'); assert.equal(cases.length, 216);
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    let nodes = null, serialized = null, length = null, error;
    try {
      const value = PValue.deserialize(reader, v.fixedWidth);
      let current = value instanceof ValueStructArray ? value.getValue()[0] : value;
      nodes = [];
      for (let i = 0; i < v.depth; i++) {
        nodes.push({ typeId: current.getValue(), isArray: current.isArray(), isAddressArray: current.isAddressArray(), isSparseArray: current.isSparseArray() });
        if (i + 1 < v.depth) current = current.getStructElement(1);
      }
      const writer = new Writer(); length = value.serialize(writer); serialized = writer.build().toString('hex');
    } catch (failure) { error = failure; }
    const label = JSON.stringify({ depth: v.depth, fixedWidth: v.fixedWidth, flags: v.flags, truncation: v.truncation });
    if (v.truncation === 'none') assert.equal(v.errorType, null, label);
    assert.equal(reader.offset, v.position, label); assert.deepEqual(nodes, v.nodes, label);
    assert.equal(length, v.length, label); assert.equal(serialized, v.serialized, label);
    assert.equal(error?.name ?? null, v.errorType, label); assert.equal(error?.message ?? null, v.message, label);
  }
});

test('compatibility conversion preserves deep C# struct layouts and native instance identity', () => {
  for (const v of vectors.filter(v => v.kind === 'deepStruct' && !v.fixedWidth && v.flags === 0 && v.truncation === 'none')) {
    let source = { type: Datatype.Struct, value: { typeId: 42 + v.depth - 1, elements: new Map() } };
    for (let i = v.depth - 2; i >= 0; i--) source = { type: Datatype.Struct, value: { typeId: 42 + i, elements: new Map([[1, source]]) } };
    const converted = toProtocolValue(source), writer = new Writer();
    assert.equal(toProtocolValue(converted, 512), converted);
    converted.serialize(writer); assert.equal(writer.build().toString('hex'), v.serialized);
  }
});

test('exported compatibility decoder preserves complete deep C# struct layouts', () => {
  const cases = vectors.filter(v => v.kind === 'deepStruct' && v.truncation === 'none');
  assert.equal(cases.length, 54);
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.hex, 'hex')), decoded = decodeValue(reader, v.fixedWidth);
    assert.equal(reader.offset, v.position);
    assert.equal(encodeValue(decoded).build().toString('hex'), v.serialized);
  }
});

test('compatibility struct decoding retains C# truncated and duplicate diagnostics, cursors and output', () => {
  const cases = vectors.filter(v => v.kind === 'deepStruct' || v.kind === 'structDecode');
  assert.equal(cases.length, 555);
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    let encoded = null, error;
    try { encoded = encodeValue(decodeValue(reader, v.fixedWidth)).build().toString('hex'); }
    catch (failure) { error = failure; }
    const label = `${v.kind}/${v.name ?? v.depth}/${v.fixedWidth}/${v.hex}`;
    assert.equal(reader.offset, v.position, label);
    assert.equal(error?.name ?? null, v.errorType, label); assert.equal(error?.message ?? null, v.message, label);
    assert.equal(encoded, v.kind === 'deepStruct' ? v.serialized : v.encoded, label);
  }
});
