import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Softdatatype } from '../dist/index.js';

test('Softdatatype.types preserves the complete C# dictionary and insertion order', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'));
  const contract = vectors.find(vector => vector.kind === 'softdatatypeNames');
  assert.ok(contract, 'Generate the C# oracle before testing');
  assert.deepEqual([...Softdatatype.types], contract.entries.map(entry => [entry.key, entry.name]));
  assert.equal(Softdatatype.types.get(0xffffffff), undefined);
});

test('Softdatatype.types allows dictionary mutation with a stable field reference', () => {
  const dictionary = Softdatatype.types;
  const key = Softdatatype.S7COMMP_SOFTDATATYPE_BOOL;
  const original = dictionary.get(key);
  try {
    dictionary.set(key, 'Custom Bool');
    assert.equal(Softdatatype.types.get(key), 'Custom Bool');
    dictionary.set(0xffffffff, 'Custom');
    assert.equal(Softdatatype.types.get(0xffffffff), 'Custom');
    assert.equal(Softdatatype.types, dictionary);
  } finally {
    dictionary.set(key, original);
    dictionary.delete(0xffffffff);
  }
});
