import test from 'node:test';
import assert from 'node:assert/strict';
import { S7CommPlusSymbolCommentCatalog as Catalog } from '../dist/index.js';
import { BlockInterfaceModel } from '../dist/internal/block-interface-model.js';
test('comment interface model follows zero-based subparts and namespace-insensitive attributes', () => {
  const xml = `<Root xmlns:n="urn:test"><Part Kind="Other"/><Part n:kind="dbsource"><Member ID="51" Name="General" SubPartIndex="0"/>
    <Member ID="52" Name="Array" SubPartIndex="1"/></Part><Part Kind="Comments"/><Part Kind="Struct"><Member ID="65" n:Name="Enabled"/></Part>
    <Part Kind="Struct"><Member ID="7" Name="Item" SubPartIndex="0"/></Part></Root>`;
  const model = BlockInterfaceModel.tryCreate(xml);
  assert.equal(model.tryResolveMemberPath('51:65'), 'General.Enabled');
  assert.equal(model.tryResolveMemberPath('52:7:65'), 'Array.Item.Enabled');
  assert.equal(model.tryResolveMemberPath('51'), 'General');
  for (const path of ['', '51:', ' 51', '51:66', '51:65:1']) assert.equal(model.tryResolveMemberPath(path), null);
  assert.equal(BlockInterfaceModel.tryCreate(''), null);
  assert.equal(BlockInterfaceModel.tryCreate('<Root><Part Kind="Struct"/></Root>'), null);
  assert.throws(() => BlockInterfaceModel.tryCreate('<Root>'));
});
test('symbol comments normalize nested array indices, prefer symbol matches and require exact area addresses', () => {
  const symbolic = new Map([[1031, 'Symbol']]), absolute = new Map([[1033, 'Address']]);
  const symbols = new Map([['DB.Array.Member', symbolic], ['DB.Stray]', symbolic]]);
  const addresses = new Map([['8A0E002A.1.2', absolute]]);
  const catalog = new Catalog(42, 'DB', symbols, addresses);
  symbols.clear(); addresses.clear();
  assert.equal(catalog.count, 3);
  for (const name of ['DB.Array[1,2].Member', 'DB.Array[[nested]].Member', 'DB.Array.Member[3]', 'DB.Stray]'])
    assert.equal(catalog.tryGetComments({ name, accessSequence: '8a0e002a.1.2' }), symbolic);
  assert.equal(catalog.tryGetComments({ name: 'db.Array.Member', accessSequence: '8a0e002a.1.2' }), absolute);
  assert.equal(catalog.tryGetComments({ name: '', accessSequence: '8A0E002A.1.2.3' }), null);
  assert.equal(catalog.tryGetComments({ name: 'DB.Array[unterminated', accessSequence: '' }), null);
  assert.equal(catalog.tryGetComments({ name: '', accessSequence: '' }), null);
  assert.throws(() => catalog.tryGetComments(null), TypeError);
  assert.throws(() => new Catalog(0, null, null, new Map([['ab', symbolic], ['AB', absolute]])), /Duplicate/);
  const empty = new Catalog(0, null, null, null); assert.equal(empty.count, 0); assert.equal(empty.name, '');
});
