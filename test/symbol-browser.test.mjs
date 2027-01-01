import test from 'node:test';
import assert from 'node:assert/strict';
import { S7CommPlusSymbolPath as Path } from '../dist/internal/symbol-path.js';
import { S7CommPlusSymbolBrowser } from '../dist/symbol-browser.js';
import { S7CommPlusBrowseNode } from '../dist/browse-node.js';
import { S7CommPlusBlockType } from '../dist/metadata-types.js';
import { Softdatatype } from '../dist/constants.js';
import { S7CommPlusException } from '../dist/exceptions.js';
import { S7Consts } from '../dist/net/errors.js';

const db = { name: 'SC.GC.db_AlarmList', type: S7CommPlusBlockType.DB, relationId: 0x8a0e0005 };
const short = { ...db, name: 'SC', relationId: 0x8a0e0001 };
const source = `<BlockInterface><Part Kind="DBSource"><Payload><Root>
  <Member ID="51" Name="flag" RID="0x02000001" StdO="0" LID="9" />
  <Member ID="52" Name="echo" RID="0x02010001" Type="Array[0..2] of Bool" StdO="16" LID="21" />
  <Member ID="53" Name="trig" RID="0x91000001" Type="R_TRIG" StdO="24" LID="22" />
</Root></Payload></Part></BlockInterface>`;
function fixture() {
  const reads = [], logs = [];
  const client = {
    options: { address: 'localhost', port: 102, logger: { log: (...args) => logs.push(args) } },
    async browseBlocksAsync() { return [short, db, { ...db, name: '' }, { ...db, type: S7CommPlusBlockType.FB }]; },
    async getBlockContentsAsync(...args) { reads.push(args); return [{ interfaceDescription: source }]; }
  };
  return { client, reads, logs, browser: new S7CommPlusSymbolBrowser(client) };
}

test('symbol path keeps quoted identifiers and multidimensional indices intact', () => {
  assert.throws(() => new S7CommPlusSymbolBrowser(null), { name: 'ArgumentNullException', paramName: 'client' });
  assert.equal(String(new S7CommPlusBrowseNode({ name: 'member' })), 'member');
  assert.deepEqual(Path.split(null), []);
  assert.deepEqual(Path.split('DB1."Some.Name".arr[2,4]'), ['DB1', '"Some.Name"', 'arr[2,4]']);
  assert.deepEqual(Path.split('DB1."Unterminated.Name'), ['DB1', '"Unterminated.Name']);
  assert.deepEqual(Path.split('A..B.'), ['A', '', 'B']);
  assert.equal(Path.unquote('"'), '"');
  assert.equal(Path.normalize('"SC.EX.db_AlarmList"."Some.Name"'), 'SC.EX.db_AlarmList.Some.Name');
  assert.equal(Path.unquote(Path.quoteIfContainsDot(db.name)), db.name);
});

test('a failed source read is cached for the selected DB but an aborted read remains retryable', async () => {
  const { browser, logs, client } = fixture();
  let requests = 0;
  const controller = new AbortController();
  const cancellation = new TypeError('cancelled via signal');
  controller.abort(cancellation);
  client.getBlockContentsAsync = async (_ids, signal) => {
    requests++;
    signal?.throwIfAborted();
    throw new S7CommPlusException('GetBlockContents', 'localhost:102', 1, false, 'source unavailable');
  };
  await assert.rejects(browser.browseNodeAsync(short.name, controller.signal), error => error === cancellation);
  assert.deepEqual(await browser.browseNodeAsync(short.name), []);
  assert.deepEqual(await browser.browseNodeAsync(short.name), []);
  assert.equal(requests, 2);
  assert.equal(logs.length, 1);
  assert.equal(logs[0][0], 'warning');
  assert.equal(logs[0][2].message, 'source unavailable');
});

test('lazy DB browse matches the longest prefix, reads one interface at a time and reuses its XML', async () => {
  const { browser, reads } = fixture();
  const signal = new AbortController().signal;
  assert.equal(browser.clearCache(), false);
  const roots = await browser.browseNodeAsync(null);
  assert.deepEqual(roots.map(String), ['SC', '"SC.GC.db_AlarmList"']);
  assert.equal(roots[1].nativeTypeName, 'Struct');
  assert.equal(roots[1].accessSequence, '8A0E0005');
  assert.deepEqual(reads, []);
  const [flag, echo] = await browser.browseNodeAsync(roots[1].symbolPath, signal);
  assert.equal(flag.accessSequence, '8A0E0005.9');
  assert.equal(flag.symbolPath, '"SC.GC.db_AlarmList".flag');
  assert.equal(echo.arrayDimension, 3);
  assert.deepEqual((await browser.browseNodeAsync(db.name + '.echo')).map(n => n.name), ['echo[0]', 'echo[1]', 'echo[2]']);
  assert.deepEqual(reads, [[[db.relationId], signal, true]]);
  await browser.browseNodeAsync(short.name);
  await browser.browseNodeAsync(db.name);
  assert.deepEqual(reads.map(args => args[0]), [[db.relationId], [short.relationId], [db.relationId]]);
  assert.equal(browser.clearCache(), true);
  assert.equal(browser.clearCache(), false);
});

test('concurrent list requests share a load, faulted and invalidated requests do not poison the cache', async () => {
  const { browser, client } = fixture();
  const first = Promise.withResolvers(), second = Promise.withResolvers();
  let requests = 0;
  client.browseBlocksAsync = () => [first.promise, second.promise, Promise.resolve([db])][requests++];
  const a = browser.browseNodeAsync(''), b = browser.browseNodeAsync('');
  assert.equal(requests, 1);
  first.reject(new Error('read failed'));
  await Promise.all([assert.rejects(a, /read failed/), assert.rejects(b, /read failed/)]);
  const stale = browser.browseNodeAsync('');
  assert.equal(browser.clearCache(), false);
  second.resolve([short]);
  assert.equal((await stale)[0].name, short.name);
  assert.equal((await browser.browseNodeAsync(''))[0].name, db.name);
  assert.equal(requests, 3);
});

test('missing DB and member report the metadata error, while malformed source logs and returns no nodes', async () => {
  const { client, logs, browser } = fixture();
  for (const path of ['missing', 'SC.missing']) {
    await assert.rejects(browser.browseNodeAsync(path), error => error instanceof S7CommPlusException &&
      error.operation === 'BrowseNode' && error.errorCode === S7Consts.errS7CommPlusMetadataUnavailable &&
      error.endpoint === 'localhost:102' && !error.isTransient && error.message.includes('not found'));
  }
  client.getBlockContentsAsync = async () => [{ interfaceDescription: '<invalid>' }];
  assert.deepEqual(await browser.browseNodeAsync(db.name), []);
  assert.deepEqual(await browser.browseNodeAsync(db.name), []);
  assert.equal(logs.length, 1);
  assert.match(logs[0][1], /interface XML/);
});

test('system-node fallback caches nonempty client snapshots, respects providers and propagates aborts', async () => {
  const { browser, client } = fixture();
  let calls = 0;
  const leaf = { name: 'SC.trig.CLK', softdatatype: Softdatatype.S7COMMP_SOFTDATATYPE_BOOL, accessSequence: '8A0E0001.16.1' };
  client.browseAsync = async () => { calls++; return [leaf]; };
  for (let i = 0; i < 2; i++) {
    const [clk] = await browser.browseNodeAsync('SC.trig');
    assert.equal(clk.accessSequence, leaf.accessSequence);
    assert.equal(clk.name, 'CLK');
  }
  assert.equal(calls, 1);
  browser.variableSnapshotProvider = async () => [{ ...leaf, name: 'SC.trig.Q' }];
  assert.equal((await browser.browseNodeAsync('SC.trig'))[0].name, 'Q');
  const abort = new DOMException('cancelled', 'AbortError');
  browser.variableSnapshotProvider = async () => { throw abort; };
  await assert.rejects(browser.browseNodeAsync('SC.trig'), error => error === abort);
  assert.equal(calls, 1);
});
