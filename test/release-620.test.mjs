import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Browser, NodeType, PObject, PVartypeListElement, VarInfo, Reader, PValue, Notification,
  ValueBlob, ValueBlobArray, ValueBlobSparseArray, S7CommPlusClient, S7CommPlusMemoryArea, S7Consts } from '../dist/index.js';
import { resolveDbMember, indexDbFields } from '../dist/db-members.js';
import { S7CommPlusProtocolSymbols } from '../dist/internal/protocol-symbols.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

// S7CommPlusDriver 6.20.0 fixtures adapted from gijzelaerr/s7commplus-python #310.
test('BOOL records use the same positions for browsing, trace metadata and DB member lookup', async () => {
  for (const [hex, opt, standard] of [
    ['0c000000709d275f0180810014000c00', 0, 0],
    ['0d000000bd0e31fc018a801114000c00', 1, 1],
    ['0e0000002bb8a813018e812214000c00', 2, 2],
    ['1c00000058369a4c018ac05d24002400', 5, 5],
    ['0d000000bd0e31fc018a005314000c00', 3, 5],
    ['0d000000bd0e31fc011a820014000c00', 2, 2]
  ]) {
    const field = new PVartypeListElement();
    field.deserialize(new Reader(Buffer.from(hex, 'hex')));
    const type = new PObject(100);
    type.addTagDescription('Flag', field);
    const browser = new Browser(false);
    browser.addBlockNode(NodeType.Root, 'Data', 0x8a0e0001, type.relationId);
    browser.setTypeInfoContainerObjects([type]);
    browser.buildTree(); browser.buildFlatList();
    const [info] = browser.getVarInfoList();
    const trace = new VarInfo();
    S7CommPlusProtocolSymbols.accumulateTraceAddressMetadata(trace, field);
    for (const entry of [info, trace]) assert.deepEqual([entry.optBitoffset, entry.nonOptBitoffset], [opt, standard], hex);
    const member = await resolveDbMember(0x8a0e0001, type.relationId, 'Flag', async () => indexDbFields(type));
    assert.equal(member.bitOffset, field.getAttributeFlagOptimizedAccess()
      ? info.optAddress * 8 + opt : info.nonOptAddress * 8 + standard, hex);
  }
});

// S7-1500 captures from upstream BlobFixtureTests (#227).
test('sparse alarm texts and dynamic text library arrays stop at the next attribute', () => {
  const captures = JSON.parse(readFileSync(new URL('./blob-captures.json', import.meta.url)));
  const input = (data, trailer) => new Reader(Buffer.concat([Buffer.from(data, 'base64'), Buffer.of(trailer)]));
  const alarm = input(captures.alarm, 0xff);
  const texts = PValue.deserialize(alarm).getValue();
  assert.deepEqual([...texts.keys()], [0x04090001, 0x04090002, 0x04090003, 0x04090006, 0x04090009]);
  assert.equal(texts.get(0x04090006).value.toString(), 'Alarm class: Acknowledgement');
  assert.equal(alarm.u8(), 0xff);
  const library = input(captures.textLibrary, 0xa2);
  assert.deepEqual(PValue.deserialize(library).getValue().map(blob => blob.getValue().length), [124, 518, 1746]);
  assert.equal(library.offset, 2399);
  assert.equal(library.u8(), 0xa2);
});

test('empty BLOB arrays leave the following notification value intact (#307)', () => {
  for (const flags of ['20', '40', 'a0', 'c0']) {
    const notification = new Notification(2);
    notification.deserialize(new Reader(Buffer.from('704000250004000000000309019200000002' + flags + '1400920000000300022a00', 'hex')));
    const array = notification.values.get(2);
    const sparse = flags === '40' || flags === 'c0';
    assert.ok(array instanceof (sparse ? ValueBlobSparseArray : ValueBlobArray));
    assert.equal(sparse ? array.getValue().size : array.getValue().length, 0);
    assert.equal(notification.values.get(3).getValue(), 42);
  }
});

test('BLOBs reject conflicting shapes, repeated sparse keys and impossible or truncated counts', () => {
  for (const hex of ['301400', '501400', '601400', 'd01400', '401402000001000002000000', '2014020001aa0005bb', '20147f0000'])
    assert.throws(() => PValue.deserialize(new Reader(Buffer.from(hex, 'hex'))), { name: 'InvalidDataException' }, hex);
});

test('short and oversized DB and marker replies allow an immediate retry (#344)', async () => {
  for (const area of [2, S7CommPlusMemoryArea.Markers]) for (const size of [3, 5]) {
    const client = new S7CommPlusClient({ address: 'unused' });
    mockConnectedSession(client);
    let length = size;
    client.protocolSession.readValues = async () => ({
      result: 0, errors: [0n], values: [new ValueBlob(0, Buffer.of(0, 1, 2, 3, 4).subarray(0, length))]
    });
    try {
      await assert.rejects(client.readBytesAsync(area, 0, 4), { errorCode: S7Consts.errCliInvalidPlcAnswer });
      length = 4;
      assert.deepEqual(await client.readBytesAsync(area, 0, 4), Buffer.of(0, 1, 2, 3));
    } finally { client.close(); }
  }
});
