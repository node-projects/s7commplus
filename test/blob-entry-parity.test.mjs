import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { emptyByteArray } from '../dist/internal/empty-byte-array.js';
import { toProtocolValue } from '../dist/core/value-conversion.js';
import { requireClrArgument } from '../dist/internal/clr-reference.js';
import { S7CommPlusAlarmBrowseService } from '../dist/services/alarm-browse-service.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('BlobEntry defaults, shared bytes and sparse partial serialization retain actual C# behavior', () => {
  const cases = vectors.filter(v => v.kind === 'blobEntry'); assert.equal(cases.length, 64);
  assert.equal(driver.ValueBlobSparseArray.BlobEntry, driver.BlobEntry);
  for (const v of cases) for (const compatibility of [false, true]) {
    const bytes = ['default', 'null'].includes(v.mode) ? null : v.mode === 'empty' ? Buffer.alloc(0) : Buffer.from([1, 2]);
    const entry = v.mode === 'default' ? new driver.BlobEntry() : new driver.BlobEntry(v.root, bytes);
    const source = new Map();
    if (v.preceding) source.set(7, new driver.BlobEntry(1, Buffer.from([0xaa])));
    source.set(128, entry);
    const output = compatibility ? toProtocolValue(driver.value(driver.Datatype.Blob,
      new Map([...source].map(([key, item]) => [key, { rootId: item.blobRootId, data: item.value }])), v.flags))
      : new driver.ValueBlobSparseArray(source, v.flags);
    entry.blobRootId = 55; if (bytes?.length) bytes[0] = 55;
    const retained = output.getValue().get(128), writer = new driver.Writer().u8(99);
    let length = null, error;
    try { length = output.serialize(writer); } catch (failure) { error = failure; }
    assert.deepEqual({ retainedRoot: retained.blobRootId, payloadNull: retained.value === null,
      payloadHex: retained.value?.toString('hex') ?? null, samePayload: retained.value === bytes,
      sameGetter: output.getValue() === output.getValue(), length, serialized: writer.build().toString('hex'),
      errorType: error?.name ?? null, message: error?.message ?? null, diagnostic: output.toString() },
      Object.fromEntries(['retainedRoot', 'payloadNull', 'payloadHex', 'samePayload', 'sameGetter', 'length',
        'serialized', 'errorType', 'message', 'diagnostic'].map(key => [key, v[key]])), JSON.stringify(v));
  }
});

test('blob lengths retain C# allocation checks, duplicate-key order and shared empty fallback ownership', () => {
  const cases = vectors.filter(v => v.kind === 'blobLength'); assert.equal(cases.length, 960);
  for (const v of cases) for (const compact of [false, true]) {
    const reader = new driver.Reader(Buffer.from(v.hex, 'hex'));
    let output, error;
    try { output = compact ? driver.decodeValue(reader, v.fixedWidth) : driver.PValue.deserialize(reader, v.fixedWidth); }
    catch (failure) { error = failure; }
    let payloads = null, encoded = null;
    if (output) {
      const payload = output.getValue();
      const bytes = output instanceof driver.ValueBlob ? [payload] : output instanceof driver.ValueBlobArray
        ? payload.map(blob => blob.getValue()) : [...payload.values()].map(entry => entry.value);
      payloads = bytes.map(data => ({ hex: data.toString('hex'), sharedEmpty: data === emptyByteArray }));
      encoded = driver.encodeValue(output).build().toString('hex');
    }
    assert.deepEqual({ position: reader.offset, errorType: error?.name ?? null, message: error?.message ?? null,
      payloads, encoded, diagnostic: output?.toString() ?? null },
      Object.fromEntries(['position', 'errorType', 'message', 'payloads', 'encoded', 'diagnostic'].map(key => [key, v[key]])),
      `${v.shape}/${v.fixedWidth}/${v.size}/${v.tailLength}/${v.duplicate}/${compact}`);
  }
});

test('nullable sparse blob consumers retain C# fallback checks and exact argument/dereference errors', () => {
  const cases = vectors.filter(v => v.kind === 'blobEntryConsumer'); assert.equal(cases.length, 40);
  for (const v of cases) {
    const bytes = ['default', 'null'].includes(v.mode) ? null : v.mode === 'bytes' ? Buffer.from([1, 2, 3]) : Buffer.alloc(0);
    const entry = v.mode === 'default' ? new driver.BlobEntry() : new driver.BlobEntry(0, bytes);
    const value = new driver.ValueBlobSparseArray(v.mode === 'nullCollection' ? null : new Map([[0x04090002, entry]]));
    let result = null, sharedEmpty = null, error;
    try {
      if (v.operation === 'alarmTexts') result = driver.S7CommPlusAlarmTexts.fromNotificationBlobAllLanguages(value).size;
      else if (v.operation === 'memoryStream') result = new driver.Reader(requireClrArgument(bytes, 'buffer')).remaining;
      else if (v.operation === 'decompress') result = new driver.BlobDecompressor().decompress(bytes, 4);
      else result = driver.S7CommPlusMetadataService[v.operation[0].toLowerCase() + v.operation.slice(1)](value);
      if (Buffer.isBuffer(result)) { sharedEmpty = result === emptyByteArray; result = result.toString('hex'); }
      if (result instanceof Map) result = result.size;
    } catch (failure) { error = failure; }
    assert.deepEqual({ result, sharedEmpty, errorType: error?.name ?? null, message: error?.message ?? null,
      parameter: error?.paramName ?? null },
      Object.fromEntries(['result', 'sharedEmpty', 'errorType', 'message', 'parameter'].map(key => [key, v[key]])),
      `${v.operation}/${v.mode}`);
  }
  const argumentsCases = vectors.filter(v => v.kind === 'blobArgument');
  assert.equal(argumentsCases.length, 16);
  for (const v of argumentsCases) assert.throws(() => new driver.BlobDecompressor().decompress(v.size < 0 ? null : Buffer.alloc(v.size), v.offset),
    error => error.name === v.errorType && error.message === v.message && error.paramName === v.parameter, JSON.stringify(v));
});

test('configured alarm browsing retains MemoryStream argument failure for null BlobEntry payloads', async () => {
  for (const v of vectors.filter(v => v.kind === 'blobEntryConsumer' && v.operation === 'memoryStream' && ['default', 'null'].includes(v.mode))) {
    const root = new driver.PObject(0x8a7e0000), stai = new driver.PObject(1, driver.Ids.MultipleSTAI_Class_Rid);
    stai.addAttribute(driver.Ids.MultipleSTAI_STAIs, new driver.ValueBlobSparseArray(new Map([[1, new driver.BlobEntry()]])));
    root.addObject(stai);
    const service = new S7CommPlusAlarmBrowseService({});
    service.requests.explore = async () => ({ result: 0, response: { objects: [root] } });
    await assert.rejects(service.exploreASAlarms(new Map(), 1033),
      error => error.name === v.errorType && error.message === v.message && error.paramName === v.parameter);
  }
});
