import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, S7CommPlusTagAccessorCatalog as Catalog } from '../dist/index.js';

test('v1 through v5 accessor catalogs match C# validation, stream consumption and stored tag names', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'accessorCatalogBoundary');
  assert.ok(vectors.length > 150);
  for (const v of vectors) {
    const reader = new Reader(Buffer.from(v.hex, 'hex'));
    let loaded, error = null;
    try { loaded = Catalog.readFrom(reader, v.expectedHash); } catch (e) { error = e.message; }
    assert.equal(error, v.error?.replaceAll('\r\n', '\n') ?? null, v.name);
    assert.equal(reader.offset, v.position, `${v.name}: position`);
    if (!loaded) continue;
    assert.equal(loaded.requestedSymbolCount, v.requested, v.name);
    assert.deepEqual(loaded.missingSymbols, v.missing, v.name);
    assert.equal(loaded.writeTo().toString('hex'), v.rewritten, `${v.name}: v5 serialization`);
    let names = null, materializationError = null;
    try { names = [...loaded.createTags(['DB.Tag', '\ufeff'].filter(s => loaded.coversSymbols([s]))).values()].map(t => t.name); }
    catch (e) { materializationError = e.message; }
    assert.equal(materializationError, v.materializationError, v.name);
    assert.deepEqual(names, v.names, `${v.name}: names`);
  }
});

test('catalog symbol queries match C# whitespace, duplicates and validation order', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'accessorCatalogSymbols');
  assert.equal(vectors.length, 20);
  const catalog = new Catalog('hash', ['DB.Tag', '\ufeff', 'Missing'], new Map());
  for (const v of vectors) {
    let error = null, covered = null, keys = null;
    try {
      if (v.operation === 'covers') covered = catalog.coversSymbols(v.symbols);
      else keys = [...catalog.createTags(v.symbols).keys()];
    } catch (e) { error = e.message; }
    assert.equal(error, v.error?.replaceAll('\r\n', '\n') ?? null, JSON.stringify(v));
    assert.equal(covered, v.covered);
    assert.deepEqual(keys, v.keys);
  }
});
