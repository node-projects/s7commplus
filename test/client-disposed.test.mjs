import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, ItemAddress, PlcTags, Softdatatype } from '../dist/index.js';

test('disposed client operation ordering and empty shortcuts match C#', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'clientDisposed');
  assert.equal(cases.length, 24);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'plc' });
    let connects = 0, disconnects = 0;
    client.protocolSession.connect = async () => { connects++; throw new Error('Unexpected connect'); };
    client.protocolSession.tryDisconnect = async () => { disconnects++; throw new Error('Unexpected disconnect'); };
    await client.disposeAsync();
    const controller = new AbortController(); if (vector.canceled) controller.abort();
    const signal = controller.signal;
    const operations = {
      connect: () => client.connectAsync(signal),
      read: () => client.readAsync([new ItemAddress('8A0E0001.1')], signal),
      cpuInfo: () => client.getCpuInfoAsync(signal),
      legitimate: () => client.legitimateAsync('password', '', signal),
      invalidate: () => client.invalidateSymbolCatalogAsync(signal),
      disconnect: () => client.disconnectAsync(signal),
      dispose: () => client.disposeAsync(),
      scope: () => client.executeWithTimeoutAsync(1000, async () => 42, signal),
      emptyRead: () => client.readAsync([], signal),
      emptyCatalog: () => client.createTagAccessorCatalogAsync([], 'hash', signal),
      tags: () => client.subscribeTagsAsync([PlcTags.tagFactory('Tag', new ItemAddress('8A0E0001.1'), Softdatatype.S7COMMP_SOFTDATATYPE_INT)], null, signal),
      alarms: () => client.subscribeAlarmsAsync(undefined, signal),
    };
    let failure;
    try { await operations[vector.operation](); } catch (error) { failure = error; }
    const category = failure?.name === 'ObjectDisposedException' ? 'disposed' : failure && failure === signal.reason ? 'canceled' : failure ? 'other' : 'success';
    assert.equal(category, vector.category, `${vector.operation}/${vector.canceled}`);
    assert.equal(failure?.objectName ?? null, vector.objectName);
    if (vector.message !== null) assert.equal(failure.message.replaceAll('\r\n', '\n'), vector.message.replaceAll('\r\n', '\n'));
    assert.equal(connects, vector.connects); assert.equal(disconnects, vector.disconnects);
  }
});
