import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const text = units => units === null ? null : String.fromCharCode(...units);
const units = text => text === null ? null : text.split('').map(character => character.charCodeAt(0));

test('nullable WString declarations retain C# values, collection ownership and partial UTF8 argument failures', () => {
  const cases = vectors.filter(v => v.kind === 'nullableString'); assert.equal(cases.length, 102);
  for (const v of cases) {
    const input = v.input?.map(text) ?? null;
    const source = input === null ? null : v.shape === 'sparse' ? new Map(input.map((item, index) => [128 + index, item])) : input;
    const output = v.shape === 'scalar' ? new driver.ValueWString(input[0], v.flags)
      : v.shape === 'array' ? new driver.ValueWStringArray(source, v.flags) : new driver.ValueWStringSparseArray(source, v.flags);
    if (v.mutate && input?.length) {
      if (source instanceof Map) source.set(128, source.get(128) === null ? 'mutated' : null);
      else source[0] = source[0] === null ? 'mutated' : null;
    }
    const getter = output.getValue();
    const state = v.shape === 'scalar' ? units(getter) : getter === null ? null : getter instanceof Map
      ? [...getter].map(([key, value]) => ({ key, units: units(value) })) : getter.map(units);
    const sameGetter = v.shape === 'scalar' ? null : getter === output.getValue();
    let length = null, serializeError, diagnosticError, diagnostic = null;
    const writer = new driver.Writer().u8(99);
    try { length = output.serialize(writer); } catch (error) { serializeError = error; }
    try { diagnostic = units(output.toString()); } catch (error) { diagnosticError = error; }
    assert.deepEqual({ state, sameGetter, length, encoded: writer.build().toString('hex'),
      serializeError: serializeError?.name ?? null, serializeMessage: serializeError?.message ?? null,
      serializeParameter: serializeError?.paramName ?? null, diagnostic,
      diagnosticError: diagnosticError?.name ?? null, diagnosticMessage: diagnosticError?.message ?? null },
      Object.fromEntries(['state', 'sameGetter', 'length', 'encoded', 'serializeError', 'serializeMessage',
        'serializeParameter', 'diagnostic', 'diagnosticError', 'diagnosticMessage'].map(key => [key, v[key]])),
      `${v.shape}/${v.flags}/${JSON.stringify(v.input)}/${v.mutate}`);
  }
});

test('nullable metadata strings retain C# sparse entries and XML reference-ID fallback behavior', () => {
  const cases = vectors.filter(v => v.kind === 'nullableStringMetadata'); assert.equal(cases.length, 54);
  for (const v of cases) {
    const input = text(v.input), value = new driver.ValueWStringSparseArray(new Map([[128, input], [129, null], [130, "<x RefID='9'/>"]]));
    let result = null, failure;
    try {
      result = v.operation === 'TryReadTextRefId' ? driver.S7CommPlusMetadataService.tryReadTextRefId(input)
        : [...driver.S7CommPlusMetadataService.readSparseStrings(value)].map(([key, value]) => ({ key, units: units(value) }));
    } catch (error) { failure = error; }
    assert.deepEqual({ result, errorType: failure?.name ?? null, message: failure?.message ?? null },
      Object.fromEntries(['result', 'errorType', 'message'].map(key => [key, v[key]])), `${v.operation}/${JSON.stringify(v.input)}`);
  }
});

test('block-content records retain C# nullable string maps, shared ownership and copy behavior', () => {
  const cases = vectors.filter(v => v.kind === 'nullableStringRecord'); assert.equal(cases.length, 3);
  for (const v of cases) {
    const dictionary = v.mode === 'null' ? null : new Map([[128, null], [129, v.mode === 'mixed' ? 'text' : null]]);
    const source = new driver.S7CommPlusClientBlockContent(1, null, driver.S7CommPlusProgrammingLanguage.DB, 1,
      driver.S7CommPlusBlockType.DB, null, dictionary, null, null, null, null, null, null,
      null, null, null, dictionary, dictionary, dictionary);
    const copy = source.clone(); dictionary?.set(128, 'changed');
    assert.deepEqual({ equal: source.equals(copy), sharedXml: source.xmlComments === dictionary && copy.xmlComments === dictionary,
      sharedOnline: source.onlineMetadata === dictionary && copy.onlineMetadata === dictionary,
      sharedNetworkComments: source.networkComments === dictionary && copy.networkComments === dictionary,
      sharedNetworkTitles: source.networkTitles === dictionary && copy.networkTitles === dictionary,
      values: copy.xmlComments === null ? null : [...copy.xmlComments].map(([key, value]) => ({ key, units: units(value) })),
      diagnostic: source.toString() },
      Object.fromEntries(['equal', 'sharedXml', 'sharedOnline', 'sharedNetworkComments', 'sharedNetworkTitles',
        'values', 'diagnostic'].map(key => [key, v[key]])), v.mode);
  }
});

test('null firmware strings preserve actual C# regex argument failure before any authentication request', async () => {
  const cases = vectors.filter(v => v.kind === 'nullableStringFirmware'); assert.equal(cases.length, 4);
  for (const v of cases) {
    const session = new S7CommPlusProtocolSession(), server = new driver.ValueStruct(driver.Ids.LID_SessionVersionStruct);
    server.addStructElement(driver.Ids.LID_SessionVersionSystemPAOMString, new driver.ValueWString(text(v.input)));
    let requests = 0; session.sendFunctionAndWait = async () => { requests++; throw new Error('Unexpected authentication request'); };
    let result = null, failure;
    try { result = await session.legitimate(server, 'password', ''); } catch (error) { failure = error; }
    assert.deepEqual({ result, errorType: failure?.name ?? null, message: failure?.message ?? null, parameter: failure?.paramName ?? null },
      Object.fromEntries(['result', 'errorType', 'message', 'parameter'].map(key => [key, v[key]])));
    assert.equal(requests, 0);
  }
});
