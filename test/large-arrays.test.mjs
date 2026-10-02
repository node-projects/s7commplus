import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as driver from '../dist/index.js';

const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'largeArray');
function probe(value) {
  if (value instanceof driver.ValueBlob) return value.getValue().toString('hex');
  if (value instanceof driver.ValueStruct || value instanceof driver.ValueVariant) return String(value.getValue());
  if (value instanceof driver.ValueS7String) return String(value.maximumLength);
  return typeof value === 'boolean' ? value ? 'True' : 'False' : String(value);
}
function input(v) {
  const header = Buffer.from(v.headerHex, 'hex'), sample = Buffer.from(v.sampleHex, 'hex');
  const bytes = Buffer.alloc(header.length + v.repeats * sample.length); header.copy(bytes);
  if (v.repeats !== 0) bytes.fill(sample, header.length); return bytes;
}

test('large-array oracle covers every primitive, time, descriptor, blob and struct allocation path', () => {
  assert.equal(cases.length, 208); assert.equal(new Set(cases.map(v => v.name)).size, 26);
});
for (const name of new Set(cases.map(v => v.name))) {
  test(`${name} array decoding retains C# million-plus payloads, fixed/VLQ counts and allocation overflow`, () => {
    for (const v of cases.filter(v => v.name === name)) {
      const label = `${name}/${v.fixedWidth}/${v.count}`, reader = new driver.Reader(input(v));
      let length = null, first = null, last = null, serializedLength = null, serializedHash = null, failure;
      try {
        const output = driver[v.className].deserialize(reader, v.flags, v.fixedWidth);
        if (output instanceof driver.ValueNullArray) {
          length = output.count; assert.equal(output.value, output.count, label);
        } else {
          const array = name === 'PackedStruct' ? output.getStructElement(0x02000043).getValue() : output.getValue();
          length = array.length;
          if (length > 0) { first = probe(array[0]); last = probe(array[length - 1]); }
        }
        const writer = new driver.Writer(); serializedLength = output.serialize(writer);
        serializedHash = createHash('sha256').update(writer.build()).digest('hex');
      } catch (error) { failure = error; }
      assert.deepEqual({ consumed: reader.offset, length, first, last, serializedLength, serializedHash,
        errorType: failure?.name ?? null, message: failure?.message ?? null },
        { consumed: v.consumed, length: v.length, first: v.first, last: v.last, serializedLength: v.serializedLength,
          serializedHash: v.serializedHash, errorType: v.errorType, message: v.message }, label);
    }
  });
}

test('compact value reads retain large arrays and no-payload null counts without native-only limits', () => {
  for (const name of ['Byte', 'UDInt', 'Timespan', 'Null', 'Blob']) {
    for (const v of cases.filter(v => v.name === name && (v.count === 1000001 || v.count > 0x7fffffff))) {
      const header = new driver.Writer();
      if (v.fixedWidth) header.u8(0); header.u8(v.flags);
      if (v.fixedWidth) header.u8(0); header.u8(driver.Datatype[name]);
      const reader = new driver.Reader(Buffer.concat([header.build(), input(v)]));
      const call = () => driver.decodeValue(reader, v.fixedWidth);
      if (v.errorType) assert.throws(call, error => error.name === v.errorType && error.message === v.message);
      else {
        const output = call(); assert.equal(reader.remaining, 0);
        if (name === 'Null') {
          assert.ok(output instanceof driver.ValueNullArray); assert.equal(output.count, v.count);
          assert.equal(output.value, v.count); const writer = driver.encodeValue(output);
          assert.equal(createHash('sha256').update(writer.build()).digest('hex'), v.serializedHash);
        } else if (name === 'Blob') {
          assert.ok(output instanceof driver.ValueBlobArray);
          const blobs = output.getValue();
          assert.equal(blobs.length, v.length); assert.equal(probe(blobs[0]), v.first); assert.equal(probe(blobs.at(-1)), v.last);
        } else { assert.equal(output.value.length, v.length); assert.equal(probe(output.value[0]), v.first); assert.equal(probe(output.value.at(-1)), v.last); }
      }
    }
  }
});
