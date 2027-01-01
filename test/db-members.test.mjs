import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ItemAddress, Ids, PObject, PVartypeListElement, PVarnameList, PVartypeList, POffsetInfoTypeArrayMDim,
  POffsetInfoTypeStd, POffsetInfoTypeArray1Dim, POffsetInfoTypeStruct1Dim, POffsetInfoTypeFbSfb, ValueRID,
  S7CommPlusReadResult } from '../dist/index.js';
import { prepareDbPaths, resolveDbMembers } from '../dist/db-members.js';

const db = 0x8a0e000c, rootId = 0x93000009;
function field(softdatatype, Offset, props, attributeFlags = 0x8ac0, bitoffsetinfoFlags = 0) {
  return Object.assign(new PVartypeListElement(), {
    softdatatype, offsetInfoType: Object.assign(new Offset(), props), attributeFlags, bitoffsetinfoFlags
  });
}
function type(id, fields) {
  return Object.assign(new PObject(id), {
    varnameList: Object.assign(new PVarnameList(), { names: Object.keys(fields) }),
    vartypeList: Object.assign(new PVartypeList(), { elements: Object.values(fields) })
  });
}
const root = type(rootId, {
  Flags: field(1, POffsetInfoTypeArrayMDim, { nonoptimizedAddress: 3, mdimArrayLowerBounds: [3, 1],
    mdimArrayElementCount: [3, 2], arrayElementCount: 6 }, 0, 8),
  Bits: field(1, POffsetInfoTypeStd, { nonoptimizedAddress: 5 }, 0, 0x58),
  Bytes: field(2, POffsetInfoTypeArray1Dim, { nonoptimizedAddress: 10, arrayLowerBounds: -2, arrayElementCount: 2 }, 0, 8),
  E2: field(40, POffsetInfoTypeStd, { optimizedAddress: 9 }, 0x8090, 0x10),
  Code: field(52, POffsetInfoTypeStd, { optimizedAddress: 44, nonoptimizedAddress: 24 }),
  'Step.1': field(17, POffsetInfoTypeStruct1Dim, { optimizedAddress: 16, arrayLowerBounds: -1,
    arrayElementCount: 3, optimizedStructSize: 4, relationId: 2 }),
  Instance: field(17, POffsetInfoTypeFbSfb, { relationId: 2, volatileSectionOffset: 264, retainSectionOffset: 8 }, 0xfac0),
  Duplicate: field(2, POffsetInfoTypeStd, {}),
  duplicate: field(2, POffsetInfoTypeStd, {}),
  Overflow: field(2, POffsetInfoTypeStd, { optimizedAddress: 0xffffffff }),
});
const leaf = type(2, {
  X: field(1, POffsetInfoTypeStd, { optimizedAddress: 1 }, 0x1ea2, 1),
  Y: field(40, POffsetInfoTypeStd, { optimizedAddress: 9 }, 0x8a90, 0xb0),
});
const ok = code => assert.equal(code, 0);
function session(calls, published = [root, leaf]) {
  return {
    async readValues(addresses) {
      assert.deepEqual(addresses.map(a => [a.accessArea, a.accessSubArea, a.lid]), [[db, Ids.DB_ValueActual, [1]]]);
      return { result: 0, errors: [0n], values: [new ValueRID(rootId)] };
    },
    async getTypeInformation(id) {
      calls.push(id);
      return { result: 0, objList: id === Ids.ObjectOMSTypeInfoContainer ? published : published.filter(o => o.relationId === id) };
    }
  };
}

test('online DB offsets, scalar widths, retention, packed matrices and invalid paths agree with C#', async () => {
  const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_DB_MEMBER_VECTORS ??
    new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'dbMember');
  assert.equal(vectors.length, 21, 'Regenerate the C# DB member oracle.');
  for (const published of [false, true]) {
    const calls = [];
    const result = await resolveDbMembers(session(calls), db, vectors.map(v => v.path), published, ok);
    assert.deepEqual(calls, published ? [Ids.ObjectOMSTypeInfoContainer] : [rootId, 2]);
    for (const { path, member } of vectors) {
      if (!member) assert.equal(result.has(path), false, path);
      else assert.deepEqual({ ...result.get(path) }, Object.fromEntries(Object.entries(member).map(([k, v]) =>
        [k[0].toLowerCase() + k.slice(1), v])), path);
    }
  }
});

test('missing nested types are cached and published-only lookups never probe them', async () => {
  for (const published of [false, true]) {
    const calls = [];
    const result = await resolveDbMembers(session(calls, [root]), db, ['Instance.X', 'Instance.Y', 'E2'], published, ok);
    assert.deepEqual(calls, published ? [Ids.ObjectOMSTypeInfoContainer] : [rootId, 2]);
    assert.deepEqual([...result.keys()], ['E2']);
    assert.equal(result.get('E2').bitOffset, 72);
  }
});

test('only successful typed RIDs identify the root of a DB', async () => {
  const address = new ItemAddress(db, Ids.DB_ValueActual, [1]);
  assert.equal(new S7CommPlusReadResult(address, new ValueRID(rootId), 0n).relationIdValue, rootId);
  for (const [value, error] of [[new ValueRID(rootId), 1n], [rootId, 0n], [null, 0n], [new ValueRID(0), 0n]]) {
    assert.equal(new S7CommPlusReadResult(address, value, error).relationIdValue, value instanceof ValueRID && !error ? 0 : null);
    const fake = { readValues: async () => ({ result: 0, values: [value], errors: [error] }), getTypeInformation: assert.fail };
    assert.equal((await resolveDbMembers(fake, db, ['E2'], false, ok)).size, 0);
  }
});

test('DB path validation preserves case, removes duplicates, respects cancellation and skips empty reads', async () => {
  assert.deepEqual(prepareDbPaths(db, ['a', 'A', '', '  ', 'a']), ['a', 'A']);
  for (const id of [0x8a0e0000, 0x8a0f0001, -1, db + 0.1, db + 2 ** 32])
    assert.throws(() => prepareDbPaths(id, []), { name: 'ArgumentOutOfRangeException' });
  assert.throws(() => prepareDbPaths(db, null), { name: 'ArgumentNullException' });
  assert.equal((await resolveDbMembers({ readValues: assert.fail, getTypeInformation: assert.fail }, db, [], false, ok)).size, 0);
  await assert.rejects(resolveDbMembers(session([]), db, ['E2'], false, ok, AbortSignal.abort()), { name: 'AbortError' });
});
