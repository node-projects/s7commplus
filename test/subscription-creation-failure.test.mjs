import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusConnectionException, S7CommPlusConnectionState, S7CommPlusSubscription, S7CommPlusTisWatchRequest,
  S7CommPlusTisTraceRequest, PlcTagInt, ItemAddress } from '../dist/index.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';
import { S7Consts } from '../dist/net/errors.js';

test('public tag/watch/trace creation failures match C# messages, stage whitespace and client state', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'subscriptionCreationFailure');
  assert.equal(cases.length, 78);
  const originalMarkFaulted = S7CommPlusSubscription.prototype.markFaulted;
  try {
    for (const vector of cases) {
      const client = new S7CommPlusClient({ enableWrites: true, address: 'plc', port: 12345 }); mockConnectedSession(client);
      client.protocolSession.lastErrorDetail = 'creation detail';
      const typed = new S7CommPlusConnectionException('RetainedCreation', 'retained', S7Consts.errCliAccessDenied, false, 'typed creation failure');
      const result = () => {
        if (vector.code === -1) throw new Error('creation failure');
        if (vector.code === -2) throw typed;
        return { result: vector.code, subscriptionObjectId: 0 };
      };
      client.protocolSession.createTagSubscription = async () => result();
      client.protocolSession.createTisWatchSubscription = client.protocolSession.createTisTraceSubscription = async request => {
        request.lastLifecycleStage = vector.stage; return result();
      };
      const events = [], order = []; let markedFault;
      client.on('communicationError', () => { events.push('error'); order.push('clientError'); });
      client.on('connectionStateChanged', args => { events.push(S7CommPlusConnectionState[args.newState]); order.push('clientState'); });
      S7CommPlusSubscription.prototype.markFaulted = function(error) {
        markedFault = error; order.push('subscriptionFault'); return originalMarkFaulted.call(this, error);
      };
      const request = Object.assign(vector.flavor === 'watch' ? new S7CommPlusTisWatchRequest() : new S7CommPlusTisTraceRequest(), {
        requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) });
      let fault;
      try {
        if (vector.flavor === 'tag') await client.subscribeTagsAsync([new PlcTagInt('tag', new ItemAddress(), 5)]);
        else if (vector.flavor === 'watch') await client.openBlockOnlineViewAsync(request);
        else await client.openTisTraceAsync(request);
      } catch (error) { fault = error; }
      assert.deepEqual({ errorType: fault?.name ?? null, message: fault?.message ?? null, endpoint: fault?.endpoint ?? null,
        operation: fault?.operation ?? null, transient: fault?.isTransient ?? null, events, state: S7CommPlusConnectionState[client.state],
        cause: fault?.cause?.message ?? null, retainedIdentity: fault === typed,
        callerStage: vector.flavor === 'tag' ? '' : request.lastLifecycleStage },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'flavor', 'stage', 'code'].includes(key))), JSON.stringify(vector));
      // The C# catch reports the client error/state before faulting the newly constructed subscription.
      assert.equal(markedFault, vector.flavor === 'trace' ? undefined : fault); assert.deepEqual(order, ['clientError', ...(events.length > 1 ? ['clientState'] : []), ...(vector.flavor === 'trace' ? [] : ['subscriptionFault'])]);
      client.close();
    }
  } finally { S7CommPlusSubscription.prototype.markFaulted = originalMarkFaulted; }
});
