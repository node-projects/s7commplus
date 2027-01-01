import test from 'node:test';
import assert from 'node:assert/strict';
import { ItemAddress, Ids, PlcTagDInt, S7CommPlusClient, S7CommPlusMemoryArea, S7CommPlusWriteDisabledException,
  S7Consts, S7CommPlusConnectionState, S7CommPlusDbMember, S7CommPlusWriteProgress,
  ValueBlob, ValueByte, ValueByteArray, ValueUSInt, ValueUSIntArray } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('DB members and write progress retain C# positional record semantics', () => {
  for (const [Record, fields] of [[S7CommPlusWriteProgress, [2, 8]],
    [S7CommPlusDbMember, [5, 6, 7, 8, 'BOOL', true, false, 32, 1]]]) {
    const record = new Record(...fields), copy = record.clone();
    assert.notEqual(copy, record);
    assert.deepEqual(copy.deconstruct(), fields);
    assert.ok(record.equals(copy));
    assert.equal(record.getHashCode(), copy.getHashCode());
    assert.equal(copy.equals(new Record(0, ...fields.slice(1))), false);
  }
});

function connected(options = {}) {
  const client = new S7CommPlusClient({ address: 'unused', ...options });
  mockConnectedSession(client);
  return client;
}

test('classic ranges retain DB and controller subareas and accept the five C# response shapes', async () => {
  const client = connected({ enableWrites: true });
  const cases = [
    [1, 0x8a0e0001, new ValueBlob(0, Buffer.from([1, 2])), [1, 2]],
    [65535, 0x8a0effff, new ValueByteArray([255, 0]), [255, 0]],
    [S7CommPlusMemoryArea.Markers, Ids.NativeObjects_theMArea_Rid, new ValueUSIntArray([5, 6]), [5, 6]],
    [S7CommPlusMemoryArea.Inputs, Ids.NativeObjects_theIArea_Rid, new ValueByte(9), [9]],
    [S7CommPlusMemoryArea.Outputs, Ids.NativeObjects_theQArea_Rid, new ValueUSInt(12), [12]]
  ];
  for (const [area, rid, value, data] of cases) {
    function check(address) {
      assert.equal(address.accessArea, rid);
      assert.equal(address.accessSubArea, typeof area === 'number' ? Ids.DB_ValueActual : Ids.ControllerArea_ValueActual);
      assert.deepEqual(address.copyLocalIds(), [3, 10, data.length]);
    }
    client.protocolSession.readValues = async ([address]) => {
      check(address);
      return { result: 0, values: [value], errors: [0n] };
    };
    client.protocolSession.writeValues = async ([address], [blob]) => {
      check(address);
      assert.ok(blob instanceof ValueBlob);
      assert.equal(blob.blobRootId, 0);
      assert.deepEqual([...blob.getValue()], data);
      return { result: 0, errors: [0n] };
    };
    assert.deepEqual(await client.readBytesAsync(area, 10, data.length), Buffer.from(data));
    await client.writeBytesAsync(area, 10, Buffer.from(data));
  }
  client.close();
});

test('classic byte range API rejects invalid ranges, failed items, mismatched lengths and unauthorized writes', async () => {
  const client = connected();
  for (const args of [[0, 0, 1], [65536, 0, 1], [1, -1, 1], [1, 0, 0], ['bad', 0, 1]])
    await assert.rejects(client.readBytesAsync(...args), RangeError);
  await assert.rejects(client.writeBytesAsync(1, 0, Buffer.of(1)), S7CommPlusWriteDisabledException);
  client.protocolSession.readValues = async () => ({ result: 0, errors: [0n], values: [new ValueByte(1)] });
  await assert.rejects(client.readBytesAsync(1, 0, 2), /2-byte range/);
  client.protocolSession.readValues = async () => ({ result: 0, errors: [0x1234n], values: [] });
  await assert.rejects(client.readBytesAsync(1, 0, 2), /0x0000000000001234/);
  client.close();
});

test('block projections copy input IDs, honor limits, and fall back to ordered full reads for older sessions', async () => {
  const client = connected();
  for (const ids of [[], [3, 3], Array.from({ length: 17 }, (_, i) => i)])
    assert.throws(() => client.getBlockContentsAsync(ids), /distinct/);
  assert.throws(() => client.getBlockCallMetadataAsync([null]), /distinct/);
  client.protocolSession.getBlockContents = async (ids, sourceOnly, callsOnly) => {
    assert.deepEqual(ids, [8, 2]); assert.ok(sourceOnly && callsOnly);
    return { result: 0, contents: ids };
  };
  const blocks = [{ relationId: 8 }, { relationId: 2 }];
  const pending = client.getBlockCallMetadataAsync(blocks);
  blocks[0].relationId = 12;
  assert.deepEqual(await pending, [8, 2]);
  client.protocolSession.getBlockContents = undefined;
  client.protocolSession.getBlockContent = async id => ({ result: 0, blockContent: { id } });
  assert.deepEqual(await client.getBlockContentsAsync([7, 5]), [{ id: 7 }, { id: 5 }]);
  client.protocolSession.browseBlocksWithChangeStamps = undefined;
  client.protocolSession.browseBlocks = async () => ({ result: 0, exploreData: blocks });
  assert.deepEqual(await client.browseBlocksWithChangeStampsAsync(), { blocks, stamps: new Map() });
  client.close();
});

test('progress counts scalar failures, pads short replies and allows cancellation between batches', async () => {
  const client = connected({ enableWrites: true });
  client.tagsPerWriteRequestMax = 2;
  const tags = Array.from({ length: 5 }, (_, i) => new PlcTagDInt('tag' + i, ItemAddress.datablock(1, i), 0));
  let calls = 0;
  client.protocolSession.writeValues = async () => ({ result: 0, errors: ++calls === 1 ? [1n] : [0n, 0n] });
  const updates = [];
  const result = await client.writeAsync(tags, progress => updates.push([progress.processed, progress.total]));
  assert.deepEqual(updates, [[2, 5], [4, 5], [5, 5]]);
  assert.deepEqual(result.items.map(item => item.itemError), [1n, 0xffffffffffffffffn, 0n, 0n, 0n]);
  const controller = new AbortController();
  await assert.rejects(client.writeAsync(tags, () => controller.abort(), controller.signal), /abort/i);
  assert.equal(calls, 4);
  client.close();
});

test('bulk-capable sessions receive one expanded list at read pipeline depths above one', async () => {
  const client = connected({ readPipelineDepth: 2 });
  client.tagsPerReadRequestMax = 1;
  const sizes = [];
  client.protocolSession.readValues = async addresses => {
    sizes.push(addresses.length);
    return { result: 0, errors: addresses.map(() => 1n), values: [] };
  };
  const tags = [1, 2].map(n => new PlcTagDInt(String(n), ItemAddress.datablock(1, n), 0));
  await client.readAsync(tags);
  client.protocolSession.supportsBulkRead = false;
  await client.readAsync(tags);
  assert.deepEqual(sizes, [2, 1, 1]);
  client.close();
});

test('a rejected certificate remains inspectable without exposing mutable session data', async () => {
  const client = new S7CommPlusClient({ address: 'unused' });
  client.protocolSession.connect = async (_, attempt) => {
    attempt.observedServerCertificate = Buffer.of(1, 2, 3);
    return S7Consts.errTlsServerCertificateRejected;
  };
  await assert.rejects(client.connectAsync(), error => error.errorCode === S7Consts.errTlsServerCertificateRejected);
  assert.equal(client.state, S7CommPlusConnectionState.Faulted);
  client.serverCertificate.fill(0);
  assert.deepEqual(client.serverCertificate, Buffer.of(1, 2, 3));
  client.close();
});

test('alarm class fallback honors PLC definitions and is used only after a successful metadata read', async () => {
  const client = connected();
  client.protocolSession.getAlarmClasses = async () => ({ result: 0, classes: [{ id: 33, name: 'Local' }] });
  assert.deepEqual(await client.tryReadAlarmClassNamesCoreAsync(10), new Map([[33, 'Local'], [34, 'No Acknowledgement']]));
  client.protocolSession.getAlarmClasses = async () => ({ result: 1, classes: [] });
  assert.deepEqual(await client.tryReadAlarmClassNamesCoreAsync(10), new Map());
  client.close();
});
