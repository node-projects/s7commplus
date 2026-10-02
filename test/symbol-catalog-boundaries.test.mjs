import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VarInfo } from '../dist/index.js';
import { SymbolCatalog } from '../dist/internal/symbol-catalog.js';

test('bulk symbol normalization and catalog filtering preserve C# whitespace, ordering and first-wins identity', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'))
    .filter(vector => vector.kind === 'symbolCatalogBoundary');
  assert.ok(cases.length >= 30);
  for (const vector of cases) {
    const run = () => vector.operation === 'normalize'
      ? [...SymbolCatalog.normalizeRequestedSymbols(vector.names)]
      : [...SymbolCatalog.createSymbolCatalog(vector.names === null ? null : [
        ...vector.names.map((name, index) => Object.assign(new VarInfo(), { name, softdatatype: index })), null,
      ])].map(([name, variable]) => ({ name, datatype: variable.softdatatype }));
    if (vector.rejected) assert.throws(run, TypeError, `${vector.operation}/${JSON.stringify(vector.names)}`);
    else assert.deepEqual(run(), vector.result, `${vector.operation}/${JSON.stringify(vector.names)}`);
  }
});
