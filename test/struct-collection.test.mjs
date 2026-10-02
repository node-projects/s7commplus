import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ValueStruct, ValueStructArray, ValueUDInt, ValueBool, ValueWString, ValueByteArray, Writer, PlcTagDTL, ItemAddress, value, Datatype, encodeValue } from '../dist/index.js';
import { toProtocolValue } from '../dist/core/value-conversion.js';

class DerivedValueByteArray extends ValueByteArray {}

test('native encoding dispatch retains C# class layouts regardless of shape flags', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'nativeEncoder');
  assert.equal(cases.length, 24);
  const constructors = { ValueBool, ValueUDInt, ValueWString, ValueByteArray };
  const data = { ValueBool: true, ValueUDInt: 128, ValueWString: 'hello', ValueByteArray: [128, 255] };
  for (const v of cases) {
    const input = new constructors[v.type](data[v.type], v.flags), output = new Writer().u8(0xa5);
    assert.equal(encodeValue(input, output), output);
    assert.equal(output.length - 1, v.written); assert.equal(output.build().toString('hex'), v.bytes);
  }
});

test('struct array ownership, nullable members and partial serialization match C#', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'structArrayOwnership');
  assert.equal(cases.length, 18);
  for (const v of cases) {
    const first = new ValueStruct(314); first.addStructElement(1, new ValueUDInt(7));
    const second = new ValueStruct(315); second.addStructElement(2, new ValueBool(true));
    const source = v.shape === 'nullArray' ? null : v.shape === 'empty' ? []
      : v.shape === 'nullFirst' ? [null, second] : v.shape === 'nullLast' ? [first, null] : [first, second];
    const array = new ValueStructArray(source, v.flags);
    if (v.shape === 'mutated') source[0] = second;
    if (v.shape === 'returnedCopy') array.getValue()[0] = null;
    assert.deepEqual(array.getValue().map(item => item === null ? null : item.getValue()), v.ids);
    assert.equal(toProtocolValue(array), array);
    for (const encode of [output => array.serialize(output), output => { encodeValue(array, output); return output.length - 1; }]) {
      const output = new Writer().u8(0xa5); let written = null, failure;
      try { written = encode(output); } catch (error) { failure = error; }
      assert.equal(written, v.written); assert.equal(failure?.name ?? null, v.errorType); assert.equal(failure?.message ?? null, v.message);
      assert.equal(output.build().toString('hex'), v.bytes, JSON.stringify(v));
    }
  }
});

test('struct payloads match C# exact member types, fixed counters, range boundaries and partial failures', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'structPayloadBoundary');
  assert.equal(cases.length, 432);
  for (const v of cases) {
    const structure = new ValueStruct(v.typeId); structure.packedStructInterfaceTimestamp = 0xfedcba9876543210n;
    structure.packedStructTransportFlags = v.count2 ? 1026 : 2;
    const length = v.member === 'bytes128' ? 128 : v.member === 'bytes0' ? 0 : 3;
    const bytes = Buffer.from(Array.from({ length }, (_, i) => i * 7 & 255));
    const member = v.member === 'null' ? null : v.member === 'number' ? new ValueUDInt(7)
      : v.member === 'subclass' ? new DerivedValueByteArray(bytes) : new ValueByteArray(bytes);
    structure.addStructElement(128, member);
    if (v.second) structure.addStructElement(0xffffffff, new ValueByteArray([9, 10]));
    const converted = toProtocolValue(structure);
    assert.equal(converted, structure);
    const output = new Writer().bytes(Buffer.from([0xa5, 0x5a])); let written = null, failure;
    try { written = converted.serializePayload(output, v.fixedWidth); } catch (error) { failure = error; }
    assert.equal(written, v.written, JSON.stringify(v));
    assert.equal(failure?.name ?? null, v.errorType); assert.equal(failure?.message ?? null, v.message);
    assert.equal(output.build().toString('hex'), v.bytes, JSON.stringify(v));
  }
});

test('ValueStruct dictionary identity, null entries and failure output match actual C# calls', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'structCollection');
  assert.equal(cases.length, 96);
  for (const v of cases) {
    const structure = new ValueStruct(v.typeId), original = v.stored === 'null' ? null : new ValueUDInt(7);
    if (v.stored !== 'missing') structure.addStructElement(v.id, original);
    const output = new Writer(); let failure, text = null, isNull = null, sameReference = null;
    try {
      switch (v.operation) {
        case 'get': { const result = structure.getStructElement(v.id); isNull = result === null; sameReference = result === original; break; }
        case 'add': structure.addStructElement(v.id, new ValueBool(true)); break;
        case 'serialize': structure.serialize(output); break;
        case 'text': text = structure.toString().replaceAll('\r\n', '\n'); break;
      }
    } catch (error) { failure = error; }
    assert.equal(failure?.name ?? null, v.errorType, JSON.stringify(v));
    assert.equal(failure?.message ?? null, v.message, JSON.stringify(v));
    assert.equal(text, v.text); assert.equal(isNull, v.isNull); assert.equal(sameReference, v.sameReference);
    assert.equal(v.stored !== 'missing' && structure.getStructElement(v.id) === original, v.retained);
    assert.equal(output.build().toString('hex'), v.bytes, JSON.stringify(v));
  }
});

test('compatibility struct conversion retains null members and C# partial serialization failure', () => {
  const expected = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
    .find(v => v.kind === 'structCollection' && v.typeId === 314 && v.id === 1 && v.stored === 'null' && v.operation === 'serialize');
  assert.ok(expected);
  const input = value(Datatype.Struct, { typeId: 314, elements: new Map([[1, null]]) });
  assert.equal(toProtocolValue(input).getStructElement(1), null);
  const output = new Writer(); let failure;
  try { encodeValue(input, output); } catch (error) { failure = error; }
  assert.equal(failure?.name, expected.errorType); assert.equal(failure?.message, expected.message);
  assert.equal(output.build().toString('hex'), expected.bytes);
});

test('DTL retains the C# timestamp assignment before missing/null structure failures', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'structCollectionDtl');
  assert.equal(cases.length, 2);
  for (const v of cases) {
    const structure = new ValueStruct(0x02000043); structure.packedStructInterfaceTimestamp = 123456789n;
    if (v.stored === 'null') structure.addStructElement(0x02000043, null);
    const tag = new PlcTagDTL('Test', new ItemAddress(), 123); let failure;
    try { tag.processReadResult(structure, 0n); } catch (error) { failure = error; }
    assert.equal(failure?.name ?? null, v.errorType); assert.equal(failure?.message ?? null, v.message);
    assert.equal(tag.dtlInterfaceTimestamp.toString(), v.timestamp); assert.equal(tag.quality, v.quality);
    assert.equal(tag.lastReadError.toString(), v.lastReadError);
  }
});
