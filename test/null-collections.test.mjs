import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { emptyByteArray } from '../dist/internal/empty-byte-array.js';

const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'nullCollection');
test('all value collection constructors retain actual C# null/empty/element state, getter ownership and partial failures', () => {
  assert.equal(cases.length, 127); assert.equal(new Set(cases.map(v => v.name)).size, 29);
  for (const v of cases) {
    const sparse = v.name.endsWith('SparseArray');
    const payload = v.mode === 'null' ? null : sparse ? new Map(v.mode === 'nullElement' ? [[128, null]] : [])
      : v.mode === 'nullElement' ? [null] : [];
    let output, getter = null, sameGetter = null, count = null, firstNull = null, length = null, diagnostic = null;
    let constructorError, getterError, serializeError, diagnosticError;
    try { output = new driver[v.name](payload, v.flags); } catch (error) { constructorError = error; }
    const writer = new driver.Writer().u8(99);
    if (output) {
      try {
        getter = output.getValue(); sameGetter = getter === output.getValue();
        if (getter instanceof Map) { count = getter.size; if (count > 0) firstNull = getter.values().next().value === null; }
        else if (Array.isArray(getter)) { count = getter.length; if (count > 0) firstNull = getter[0] === null; }
      } catch (error) { getterError = error; }
      try { length = output.serialize(writer); } catch (error) { serializeError = error; }
      try { diagnostic = output.toString(); } catch (error) { diagnosticError = error; }
    }
    assert.deepEqual({ constructorError: constructorError?.name ?? null, constructorMessage: constructorError?.message ?? null,
      getterError: getterError?.name ?? null, getterMessage: getterError?.message ?? null,
      getterNull: getter === null, sameGetter, count, firstNull, length, serialized: writer.build().toString('hex'),
      serializeError: serializeError?.name ?? null, serializeMessage: serializeError?.message ?? null,
      diagnostic, diagnosticError: diagnosticError?.name ?? null, diagnosticMessage: diagnosticError?.message ?? null },
      Object.fromEntries(['constructorError', 'constructorMessage', 'getterError', 'getterMessage', 'getterNull', 'sameGetter',
        'count', 'firstNull', 'length', 'serialized', 'serializeError', 'serializeMessage', 'diagnostic', 'diagnosticError', 'diagnosticMessage'].map(key => [key, v[key]])),
      `${v.name}/${v.flags}/${v.mode}`);
  }
});

test('public array tags retain C# null reads, quality, errors and later write/diagnostic failures', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'nullCollectionTag');
  assert.equal(vectors.length, 26);
  for (const v of vectors) {
    const tag = new driver['PlcTag' + v.name]('Test', new driver.ItemAddress('52.1'), 123);
    const payload = new driver['Value' + (['Pointer', 'Any'].includes(v.name) ? 'USIntArray' : v.name)](null);
    let readError, serializeError, diagnosticError, diagnostic = null;
    try { tag.processReadResult(payload, BigInt(v.errorCode)); } catch (error) { readError = error; }
    const writer = new driver.Writer().u8(99);
    try { tag.getWriteValue().serialize(writer); } catch (error) { serializeError = error; }
    try { diagnostic = tag.toString(); } catch (error) { diagnosticError = error; }
    assert.deepEqual({ valueNull: tag.value === null, count: tag.value?.length ?? null, quality: tag.quality,
      lastReadError: String(tag.lastReadError), readError: readError?.name ?? null, readMessage: readError?.message ?? null,
      serialized: writer.build().toString('hex'), serializeError: serializeError?.name ?? null, serializeMessage: serializeError?.message ?? null,
      diagnostic, diagnosticError: diagnosticError?.name ?? null, diagnosticMessage: diagnosticError?.message ?? null },
      Object.fromEntries(['valueNull', 'count', 'quality', 'lastReadError', 'readError', 'readMessage', 'serialized',
        'serializeError', 'serializeMessage', 'diagnostic', 'diagnosticError', 'diagnosticMessage'].map(key => [key, v[key]])), `${v.name}/${v.errorCode}`);
  }
});

test('null blob payloads retain C# shared empty bytes while provided empty payloads remain owned copies', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'nullBlobOwnership');
  assert.equal(vectors.length, 16);
  for (const v of vectors) {
    const blob = new driver.ValueBlob(v.rootId, v.mode === 'null' ? null : Buffer.alloc(0), v.flags);
    const peer = new driver.ValueBlob(v.rootId, null, v.flags), writer = new driver.Writer();
    assert.deepEqual({ length: blob.serialize(writer), samePeer: blob.getValue() === peer.getValue(),
      sameGlobalEmpty: blob.getValue() === emptyByteArray, sameRepeatedGetter: blob.getValue() === blob.getValue(),
      serialized: writer.build().toString('hex'), diagnostic: blob.toString() },
      Object.fromEntries(['length', 'samePeer', 'sameGlobalEmpty', 'sameRepeatedGetter', 'serialized', 'diagnostic'].map(key => [key, v[key]])), `${v.rootId}/${v.flags}/${v.mode}`);
  }
});
