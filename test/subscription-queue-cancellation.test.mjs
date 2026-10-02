import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionState, S7CommPlusSubscription, S7CommPlusTisWatchUnavailableException,
  S7CommPlusTisWatchRequest, S7CommPlusTisTraceRequest, PlcTagInt, ItemAddress, ValueInt } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

test('pre-canceled and queued subscription creation preserves the active operation and C# client state', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'subscriptionQueueCancellation');
  assert.equal(cases.length, 8);
  const markFaulted = S7CommPlusSubscription.prototype.markFaulted;
  try {
    for (const vector of cases) for (const typedReason of [false, true]) {
      const client = new S7CommPlusClient({ enableWrites: true, address: 'plc', port: 12345 }); mockConnectedSession(client);
      let readCalls = 0, createCalls = 0, faults = 0, release, enter;
      const entered = new Promise(resolve => { enter = resolve; });
      const held = new Promise(resolve => { release = resolve; });
      client.protocolSession.readValues = async () => { readCalls++; enter(); await held; return { result: 0, values: [new ValueInt(42)], errors: [0n] }; };
      const create = async () => { createCalls++; return { result: 0, jobObjectId: 41, subscriptionObjectId: 42 }; };
      client.protocolSession.createTagSubscription = client.protocolSession.createAlarmSubscription
        = client.protocolSession.createTisWatchSubscription = client.protocolSession.createTisTraceSubscription = create;
      S7CommPlusSubscription.prototype.markFaulted = function(error) { faults++; return markFaulted.call(this, error); };
      const events = [];
      client.on('communicationError', () => events.push('error'));
      client.on('connectionStateChanged', args => events.push(S7CommPlusConnectionState[args.newState]));
      const controller = new AbortController();
      const reason = typedReason ? new S7CommPlusTisWatchUnavailableException('Queued', 'plc:12345', S7Consts.errCliInvalidParams, false, 'queued cancellation') : undefined;
      let read, readSettled = false;
      if (vector.queued) { read = client.readAsync([new ItemAddress('8A0E0001.1')]); void read.then(() => { readSettled = true; }); await entered; }
      else controller.abort(reason);
      const request = Object.assign(vector.flavor === 'trace' ? new S7CommPlusTisTraceRequest() : new S7CommPlusTisWatchRequest(), {
        requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) });
      const pending = vector.flavor === 'tag' ? client.subscribeTagsAsync([new PlcTagInt('tag', new ItemAddress(), 5)], null, controller.signal)
        : vector.flavor === 'watch' ? client.openBlockOnlineViewAsync(request, undefined, controller.signal)
        : vector.flavor === 'trace' ? client.openTisTraceAsync(request, undefined, controller.signal)
        : client.subscribeAlarmsAsync(1033, undefined, controller.signal);
      controller.abort(reason); let canceled = false;
      try { await pending; } catch (error) { canceled = error === controller.signal.reason; }
      const preservedActiveRead = read != null && !readSettled;
      release(); await read; await client.queue;
      assert.deepEqual({ canceled, preservedActiveRead, readCalls, createCalls, events,
        state: S7CommPlusConnectionState[client.state], connected: client.isConnected },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'flavor', 'queued'].includes(key))), `${JSON.stringify(vector)} typedReason=${typedReason}`);
      assert.equal(faults, 0); client.close();
    }
  } finally { S7CommPlusSubscription.prototype.markFaulted = markFaulted; }
});
