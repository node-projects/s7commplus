import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClientBlockContent as Record } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'blockContentRecord');
test('block-content record copy, equality, deconstruction, hash laws and diagnostics match C#', () => {
  assert.equal(vectors.length, 4);
  for (const v of vectors) {
    const map = new Map([[1, 'value']]), list = ['entry'], bytes = Buffer.from([1, 2, 3]), nullable = v.mode === 'nulls';
    let source = new Record(0x8a0e0001, nullable ? null : 'DB<&測試', v.mode === 'unknownEnums' ? 999 : 4,
      1, v.mode === 'unknownEnums' ? 999 : 1, nullable ? null : 'line', nullable ? null : map,
      nullable ? null : 'interface', nullable ? null : list, nullable ? null : 'code', nullable ? null : 'debug', nullable ? null : list, nullable ? null : list);
    if (v.mode === 'full') source = source.clone({ functionalObjectCodeBytes: bytes, codeModifiedTimestampBytes: bytes,
      binaryArtifacts: new Map([[1, bytes]]), onlineMetadata: map, networkComments: map, networkTitles: map,
      typeInformation: '<Object />', isFailsafeCompliant: false, engineeringVersion: '20.0' });
    const copy = source.clone(), names = v.changes.map(change => change.name[0].toLowerCase() + change.name.slice(1));
    const changes = v.changes.map((change, index) => {
      const name = names[index]; let value;
      if (['relationId', 'number'].includes(name)) value = 2;
      else if (name === 'isFailsafeCompliant') value = true;
      else if (['language', 'type'].includes(name)) value = 123;
      else if (['functionalObjectCodeBytes', 'codeModifiedTimestampBytes'].includes(name)) value = Buffer.from([1, 2, 3]);
      else if (['blockBody', 'internalReferences', 'externalReferences'].includes(name)) value = ['entry'];
      else if (name === 'binaryArtifacts') value = new Map([[1, bytes]]);
      else if (['xmlComments', 'onlineMetadata', 'networkComments', 'networkTitles'].includes(name)) value = new Map([[1, 'value']]);
      else value = 'changed';
      const changed = source.clone({ [name]: value });
      return { name: change.name, equal: source.equals(changed), copyEqual: copy.equals(changed) };
    });
    const args = source.deconstruct(), hash = source.getHashCode(); map.set(2, 'mutated'); list.push('mutated'); bytes[0] = 255;
    assert.deepEqual({ kind: v.kind, mode: v.mode, text: source.toString(), equalCopy: source.equals(copy), equalNull: source.equals(null), equalOther: source.equals({}),
      hashStable: hash === source.getHashCode(), hashCopy: source.getHashCode() === copy.getHashCode(), shared: names.map(name => source[name] === copy[name]),
      deconstructed: names.slice(0, args.length).map((name, index) => source[name] === args[index]), changes }, v);
    assert.notEqual(source, copy); assert.equal(args.length, 19);
  }
});
