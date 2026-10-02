import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BlobEntry, ValueBlobSparseArray, Writer } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const entry = (key, value) => ({ key, root: value.blobRootId, hex: value.value?.toString('hex') ?? null });
function snapshot(output) {
  const writer = new Writer().u8(99); let length = null, error;
  try { length = output.serialize(writer); } catch (failure) { error = failure; }
  return { entries: [...output.getValue()].map(([key, value]) => entry(key, value)),
    count: output.getValue().size, length, serialized: writer.build().toString('hex'),
    errorType: error?.name ?? null, message: error?.message ?? null, diagnostic: output.toString() };
}
const expected = (v, keys) => Object.fromEntries(keys.map(key => [key, v[key]]));

test('sparse BlobEntry retrieval and assignment copy fields while sharing payload bytes like C# structs', () => {
  const cases = vectors.filter(v => v.kind === 'blobDictionaryCopy'); assert.equal(cases.length, 432);
  for (const v of cases) {
    const bytes = v.mode === 'null' ? null : v.mode === 'empty' ? Buffer.alloc(0) : Buffer.from([1, 2]);
    const sourceEntry = new BlobEntry(v.root, bytes);
    const source = new Map([[128, sourceEntry], [7, new BlobEntry(1, Buffer.from([0xaa]))],
      [0xffffffff, new BlobEntry(0, Buffer.from([0xbb]))]]);
    const output = new ValueBlobSparseArray(source, v.flags), dictionary = output.getValue();
    let selected;
    if (v.access === 'index') selected = dictionary.get(128);
    else if (v.access === 'values') selected = dictionary.values().next().value;
    else if (v.access === 'entries') selected = dictionary.entries().next().value[1];
    else for (const [, item] of dictionary) { selected = item; break; }
    const initiallyShared = selected.value === bytes;
    if (v.mutation === 'payloadByte') { if (selected.value?.length) selected.value[0] = 55; }
    else {
      selected.blobRootId = 17;
      if (v.mutation !== 'field') selected.value = Buffer.from([44, 45]);
      if (v.mutation.startsWith('set')) {
        dictionary.set(128, selected);
        if (v.mutation === 'setThenField') { selected.blobRootId = 33; selected.value = Buffer.from([66]); }
        if (v.mutation === 'setThenPayloadByte') selected.value[0] = 66;
      }
    }
    sourceEntry.blobRootId = 91; source.set(128, sourceEntry);
    assert.deepEqual({ initiallyShared, retainedOriginalPayload: dictionary.get(128).value === bytes,
      sharedGetter: output.getValue() === dictionary, selected: entry(128, selected),
      source: [...source].map(([key, value]) => entry(key, value)), snapshot: snapshot(output) },
      expected(v, ['initiallyShared', 'retainedOriginalPayload', 'sharedGetter', 'selected', 'source', 'snapshot']),
      `${v.access}/${v.mutation}/${v.mode}/${v.root}/${v.flags}`);
    assert.notEqual(dictionary.get(128), dictionary.get(128));
    assert.equal(dictionary.get(128).value, dictionary.get(128).value);
  }
});

function seed(count) {
  return new ValueBlobSparseArray(new Map([128, 7, 0xffffffff].slice(0, count)
    .map(key => [key, new BlobEntry(key, Buffer.from([key & 255]))])));
}
function mutate(dictionary, mutation) {
  const replacement = new BlobEntry(77, Buffer.from([17]));
  switch (mutation) {
    case 'overwriteFirst': if (dictionary.has(128)) dictionary.set(128, replacement); break;
    case 'add': dictionary.set(9, replacement); break;
    case 'removeFirst': dictionary.delete(128); break;
    case 'removeMissing': dictionary.delete(9); break;
    case 'clear': dictionary.clear(); break;
    case 'removeReadd': dictionary.delete(128); dictionary.set(128, replacement); break;
    case 'clearAdd': dictionary.clear(); dictionary.set(9, replacement); break;
    case 'removeTwoAddTwo': dictionary.delete(128); dictionary.delete(7); dictionary.set(9, replacement); dictionary.set(10, replacement); break;
  }
}

test('sparse blob dictionary iterators retain modern C# version checks and recycled slot order', () => {
  const cases = vectors.filter(v => v.kind === 'blobDictionaryEnumerator'); assert.equal(cases.length, 216);
  for (const v of cases) {
    const output = seed(v.count), dictionary = output.getValue(), iterator = dictionary[v.access](), steps = [];
    const next = () => {
      const item = iterator.next();
      const value = item.done ? null : v.access === 'keys' ? { key: item.value }
        : v.access === 'entries' ? entry(...item.value)
          : { root: item.value.blobRootId, hex: item.value.value?.toString('hex') ?? null };
      steps.push({ done: !!item.done, value }); return !item.done;
    };
    if (v.timing === 'one') next();
    if (v.timing === 'end') while (next()) {}
    mutate(dictionary, v.mutation);
    let error;
    try { while (next()) {} } catch (failure) { error = failure; }
    assert.deepEqual({ steps, errorType: error?.name ?? null, message: error?.message ?? null, snapshot: snapshot(output) },
      expected(v, ['steps', 'errorType', 'message', 'snapshot']), `${v.count}/${v.access}/${v.timing}/${v.mutation}`);
  }
});

test('sparse blob forEach copies fields, shares bytes and checks callback mutations like C# foreach', () => {
  const cases = vectors.filter(v => v.kind === 'blobDictionaryForEach'); assert.equal(cases.length, 48);
  for (const v of cases) {
    const output = seed(v.count), dictionary = output.getValue(), entries = [], context = {};
    let error;
    try {
      dictionary.forEach(function (selected, key, actualDictionary) {
        assert.equal(this, context); assert.equal(actualDictionary, dictionary);
        selected.blobRootId = 33;
        if (selected.value?.length) selected.value[0] = 66;
        entries.push(entry(key, selected));
        if (entries.length === (v.timing === 'first' ? 1 : v.count)) mutate(dictionary, v.mutation);
      }, context);
    } catch (failure) { error = failure; }
    assert.deepEqual({ entries, errorType: error?.name ?? null, message: error?.message ?? null, snapshot: snapshot(output) },
      expected(v, ['entries', 'errorType', 'message', 'snapshot']), `${v.count}/${v.timing}/${v.mutation}`);
  }
});
