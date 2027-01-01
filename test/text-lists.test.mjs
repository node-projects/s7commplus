import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { S7CommPlusTextList as List, S7CommPlusTextListEntry as Entry, S7CommPlusTextListCatalog as Catalog,
  S7CommPlusTextListService as Service, Ids, PObject, ValueBlob, ValueBlobArray } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('text list catalogs match C# exact/range precedence, language fallback, legacy names and Unicode digits', () => {
  const entries = [new Entry(-10, 20, 'range'), new Entry(2, 2, 'exact'), new Entry(3, 3, null)];
  const languages = [1031, 1033, 1031, 0];
  const lists = [new List(512, 1031, 1, entries), new List(512, 1031, 1, [new Entry(50, 50, 'duplicate')]),
    new List(512, 0, 0, [new Entry(50, 50, 'fallback')]), new List(1584, 0, 0, entries)];
  const catalog = new Catalog(languages, lists);
  languages.length = 0; lists.length = 0; entries.length = 0;
  assert.deepEqual(catalog.languageIds, [1031, 1033, 0]);
  for (const v of vectors.filter(v => v.kind === 'textListResolve'))
    assert.equal(catalog.resolveText(v.name, BigInt(v.value), v.language), v.text, JSON.stringify(v));
  assert.equal(new Catalog(null, null).tryResolve(512, 2n, 1031), null);
});

test('ProDiag aliases and engineering name overrides match C# including case and numeric precedence', () => {
  const lists = Array.from({ length: 4 }, (_, i) => new List(0x8200 + i, 0, 0, [new Entry(2, 2, String(8200 + i))]));
  const names = new Map([
    ['SYSTEM_Global_ProDiag_SupervisionCategories', 0x8203],
    ['Project_20261226_1', 0x8201],
    ['33280', 0x8202],
  ]);
  const standard = new Catalog([1031], lists), customized = new Catalog([1031], lists, names);
  names.clear();
  const cases = vectors.filter(v => v.kind === 'textListName');
  assert.equal(cases.length, 16);
  for (const v of cases)
    assert.equal((v.custom ? customized : standard).resolveText(v.name, 2n, 1031), v.text, JSON.stringify(v));
});

test('large text lists match C# for exact values, gaps, range fallback and duplicate priority', () => {
  const entries = Array.from({ length: 33 }, (_, i) => {
    const value = (i - 16) * 2;
    return new Entry(value, value, String(value));
  });
  const sorted = new List(1, 1031, 1, entries);
  const mixed = new List(1, 1031, 1, [new Entry(-32, 32, 'Range'), ...entries, new Entry(0, 0, 'Duplicate')]);
  const cases = vectors.filter(v => v.kind === 'textListLarge');
  assert.equal(cases.length, 138);
  for (const v of cases) {
    const actual = (v.mixed ? mixed : sorted).tryResolve(BigInt(v.value));
    assert.equal(actual !== null, v.match, JSON.stringify(v));
    assert.equal(actual, v.text, JSON.stringify(v));
  }
});

test('text library pools equal translations across offsets and languages per catalog', () => {
  const lists = [], texts = new Map(), table = Buffer.alloc(26), entries = Buffer.alloc(20), strings = Buffer.alloc(16);
  table.writeUInt32LE(1, 16);
  table.writeUInt16LE(512, 20);
  entries.writeUInt32LE(2, 0);
  entries.writeInt32LE(1, 4);
  entries.writeInt32LE(2, 12);
  entries.writeUInt32LE(8, 16);
  for (const offset of [0, 8]) {
    strings.writeUInt16LE(4, offset);
    strings.write('Same', offset + 2);
  }
  for (const language of [1031, 1033]) {
    assert.equal(Service.decodeTextListLibrary(table, entries, strings, language, 1, lists, texts), 0);
    assert.deepEqual(lists.at(-1).entries.map(e => e.text), ['Same', 'Same']);
  }
  assert.deepEqual([...texts], [['Same', 'Same']]);
});

test('text library tables match C# signed and legacy records, UTF-8, truncation and partial results', () => {
  for (const v of vectors.filter(v => v.kind === 'textListDecode')) {
    const lists = [];
    assert.equal(Service.decodeTextListLibrary(...v.tables.map(t => Buffer.from(t, 'hex')), 1031, 1, lists), v.result);
    assert.deepEqual(JSON.parse(JSON.stringify(lists)), v.lists);
  }
  assert.equal(Service.decodeTextListLibrary(null, null, null, 0, 0, []), S7Consts.errIsoInvalidPDU);
});

test('text list service discovers CPU languages, reads independent library first and propagates errors', async () => {
  let cultures = 0;
  const service = new Service({}, { async getCpuCultureInfo() { cultures++; return { result: 0, cultureInfo: { languageIds: [1031, 1033] } }; } });
  const calls = [];
  service.requests.explore = async (...args) => { calls.push(args); return { result: 0, response: { objects: [] } }; };
  let reply = await service.getTextLists(null);
  assert.equal(reply.result, 0); assert.equal(cultures, 1);
  assert.deepEqual(calls, [[0x8a370000, null, 0], [0x8a370407, null, 0], [0x8a370409, null, 0]]);
  calls.length = 0;
  await service.getTextLists([0, 1031, 1031]); assert.equal(calls.length, 2); assert.equal(cultures, 1);
  calls.length = 0;
  reply = await service.getTextLists([-1]); assert.equal(reply.result, S7Consts.errCliInvalidParams); assert.equal(calls.length, 0);
  service.requests.explore = async () => ({ result: 123, response: null });
  reply = await service.getTextLists([1031]); assert.equal(reply.result, 123); assert.equal(reply.catalog, Catalog.empty);
  const library = new PObject(1, Ids.TextLibraryClassRID);
  service.requests.explore = async () => ({ result: 0, response: { objects: [library] } });
  assert.equal((await service.getTextLists([0])).result, S7Consts.errIsoInvalidPDU);
  const v = vectors.find(v => v.kind === 'textListDecode' && v.result === 0);
  const tables = v.tables.map(t => Buffer.from(t, 'hex'));
  library.attributes.set(Ids.TextLibraryOffsetArea, new ValueBlobArray(tables.slice(0, 2).map(t => new ValueBlob(0, t))));
  library.attributes.set(Ids.TextLibraryStringArea, new ValueBlob(0, tables[2]));
  reply = await service.getTextLists([0]); assert.equal(reply.result, 0);
  assert.equal(reply.catalog.resolveText('512', 0n, 1031), 'Grüße 😀');
});
