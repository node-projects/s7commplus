import test from 'node:test';
import assert from 'node:assert/strict';
import { Datatype, ElementID, PObject, Reader, Writer, S7p, PValue, ValueBool } from '../dist/index.js';

test('legacy FW2 type descriptions and relations are available through both object decoders', () => {
  const w = new Writer().u8(ElementID.StartOfObject).u32(123).vlq(1).vlq(0).vlq(0);
  const tag = (name, kind, type, specific) => {
    const bytes = Buffer.from(name);
    w.u8(ElementID.StartOfTagDescription).u8(kind).vlq(bytes.length).bytes(bytes).u8(0)
      .u8(type).vlq(100).u32(0x3d00000).vlq(0x1000).vlq(specific);
    if (kind >= 4 && kind <= 7) w.vlq(0).vlq(1);
    return w.vlq(123).vlq(456);
  };
  tag('Motor', 0, Datatype.Struct, 0x1234).u8(ElementID.TerminatingTagDescription);
  tag('Ä', 1, Datatype.Bool, 0).vlq(1).vlq(2).u8(ElementID.TerminatingTagDescription);
  tag('Points', 2, Datatype.Struct, 123).vlq(-3, 32, true).vlq(2).vlq(1).vlq(2).u8(ElementID.TerminatingTagDescription);
  tag('Name', 4, Datatype.WString, 42).u8(ElementID.TerminatingTagDescription);
  tag('Flag', 5, Datatype.Bool, 0).vlq(3).vlq(4); // no trailer
  tag('Names', 6, Datatype.S7String, 24).vlq(-1, 32, true).vlq(3).vlq(4).vlq(5).u8(ElementID.TerminatingTagDescription);
  tag('Grid', 7, Datatype.Struct, 456).vlq(2).vlq(3).vlq(2).vlq(-1, 32, true).vlq(3)
    .vlq(4, 32, true).vlq(5).u8(ElementID.TerminatingTagDescription);
  tag('Unknown', 8, Datatype.Byte, 0).vlq(888).u8(ElementID.TerminatingTagDescription);
  w.u8(ElementID.TerminatingTagDescription).u8(ElementID.Relation).vlq(128).u32(0xfedcba98).u8(ElementID.TerminatingObject);
  for (const decode of [r => PObject.deserialize(r), r => S7p.decodeObjectList(r).value[0]]) {
    const r = new Reader(w.build()), obj = decode(r);
    assert.equal(r.remaining, 0);
    assert.equal(obj.deserializeByteCount, w.length);
    assert.equal(obj.relations.get(128), 0xfedcba98);
    assert.deepEqual(obj.varnameList.names, ['Motor', 'Ä', 'Points', 'Name', 'Flag', 'Names', 'Grid', 'Unknown']);
    const items = obj.vartypeList.elements;
    assert.equal(items[0].attributeFlags, 0xfe00);
    assert.equal(items[0].bitoffsetinfoFlags, 0x88);
    assert.equal(items[0].lid, 0x1000);
    const offsets = items.map(i => i.offsetInfoType);
    assert.equal(offsets[0].getRelationId(), 0x1234);
    assert.equal(offsets[1].nonoptimizedAddress, 456);
    assert.equal(offsets[2].getArrayLowerBounds(), -3);
    assert.equal(offsets[2].getRelationId(), 123);
    assert.equal(offsets[3].maxStringLength(), 42);
    assert.equal(offsets[4].optimizedAddress, 123);
    assert.equal(offsets[5].maxStringLength(), 24);
    assert.equal(offsets[6].getArrayElementCount(), 15);
    assert.deepEqual(offsets[6].getMdimArrayLowerBounds(), [-1, 4, 0, 0, 0, 0]);
    assert.equal(offsets[7].optimizedAddress, 0);
  }
});

test('scalar zero-flag booleans are shared and cannot be mutated', () => {
  const bool = (flag, val) => PValue.deserialize(new Reader(Buffer.from([flag, Datatype.Bool, val])));
  assert.ok(bool(0, 1) instanceof ValueBool);
  assert.equal(bool(0, 1), bool(0, 255));
  assert.equal(bool(0, 0), bool(0, 0));
  assert.notEqual(bool(1, 1), bool(1, 1));
  assert.ok(Object.isFrozen(bool(0, 0)));
});

test('VLQ byte lengths agree with the wire encoding at every UInt32 transition', () => {
  for (const [value, expected] of [[0, 1], [127, 1], [128, 2], [16383, 2], [16384, 3],
    [0x1fffff, 3], [0x200000, 4], [0xfffffff, 4], [0x10000000, 5], [0xffffffff, 5]]) {
    const w = new Writer();
    assert.equal(S7p.getUInt32VlqLength(value), expected);
    assert.equal(S7p.encodeUInt32Vlq(w, value), expected);
    assert.equal(w.length, expected);
    assert.equal(S7p.decodeUInt32Vlq(new Reader(w.build())).value, value);
  }
});

test('short floating point reads return zero and leave the cursor in place', () => {
  for (const [method, size] of [['decodeFloat', 4], ['decodeDouble', 8]]) {
    const reader = new Reader(Buffer.alloc(size - 1, 0xff));
    assert.deepEqual(S7p[method](reader), { length: 0, value: 0 });
    assert.equal(reader.offset, 0);
  }
});

test('packed DTL frames keep their two lengths, timestamp and payload through both variable and fixed-width reads', () => {
  const bytes = Buffer.from(Array.from({ length: 24 }, (_, i) => i));
  for (const fixed of [false, true]) {
    const w = new Writer();
    if (fixed) w.u16(16).u16(Datatype.Struct); else w.u8(16).u8(Datatype.Struct);
    w.u32(0x02000043).u64(0xfedcba9876543210n);
    if (fixed) w.u32(1027).u32(12).u32(24); else w.vlq(1027).vlq(12).vlq(24);
    const frame = w.bytes(bytes).build();
    const array = PValue.deserialize(new Reader(frame), fixed);
    const [first, second] = array.getValue();
    assert.equal(first.packedStructInterfaceTimestamp, 0xfedcba9876543210n);
    assert.equal(first.packedStructTransportFlags, 3);
    assert.deepEqual(second.getStructElement(0x02000043).getValue(), [...bytes.subarray(12)]);
    const output = new Writer();
    array.serialize(output);
    if (!fixed) assert.deepEqual(output.build(), frame);
    assert.throws(() => PValue.deserialize(new Reader(frame.subarray(0, -1)), fixed), /exceeds/);
    frame[frame.length - 25] = 23;
    assert.throws(() => PValue.deserialize(new Reader(frame), fixed), /multiple/);
  }
});
