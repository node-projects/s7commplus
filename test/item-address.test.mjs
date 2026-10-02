import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ItemAddress, Writer } from '../dist/index.js';

test('ItemAddress matches C# parsing, compact storage and mutable list behavior', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind.startsWith('itemAddress'));
  assert.equal(vectors.length, 42);
  assert.throws(() => new ItemAddress(null));
  assert.throws(() => ItemAddress.parse(undefined));
  for (const v of vectors) {
    let address;
    if (v.kind === 'itemAddressParse') {
      if (!v.valid) { assert.throws(() => new ItemAddress(v.input)); assert.throws(() => ItemAddress.parse(v.input)); continue; }
      address = new ItemAddress(v.input);
      assert.equal(address.accessArea, v.area); assert.equal(address.accessSubArea, v.subArea);
      assert.equal(ItemAddress.parse(v.input).getAccessString(), v.access);
    } else {
      address = new ItemAddress(0x52, 128); address.symbolCrc = 0xffffffff;
      for (let i = 0; i < v.count; i++) address.addLocalId(i * 127);
      if (v.materialize) { address.lid.push(0xffffffff); if (v.count > 0) address.lid[0] = 42; }
      address.addLocalId(12345); address.setAccessAreaToDatablock(0xffff1234);
      assert.equal(address.getNumberOfFields(), v.fields);
    }
    assert.deepEqual(address.copyLocalIds(), v.ids);
    assert.equal(address.localIdCount, v.ids.length);
    const copy = address.copyLocalIds(); copy.push(77); assert.equal(address.localIdCount, v.ids.length);
    assert.equal(address.getAccessString(), v.access);
    assert.equal(address.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    const writer = new Writer(); assert.equal(address.serialize(writer), v.length); assert.equal(writer.build().toString('hex'), v.hex);
    assert.throws(() => address.getLocalId(-1)); assert.throws(() => address.getLocalId(address.localIdCount));
    const replacement = [42]; address.lid = replacement; address.addLocalId(43);
    assert.equal(address.lid, replacement); assert.deepEqual(address.copyLocalIds(), [42, 43]);
    assert.throws(() => { address.lid = null; });
  }
});
