import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Writer } from '../dist/index.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';

test('TIS watch and trace deletion match C# request order, first error, state reset and idempotence', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'tisServiceDelete');
  assert.equal(cases.length, 32);
  for (const vector of cases) {
    const calls = [], session = {
      async sendFunction(request) {
        const writer = new Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex')); return 17;
      },
      async sendFunctionAndWait(request) { return this.sendFunction(request); },
      async deleteObject(id) { calls.push('delete:' + id); return id === 200 ? vector.subscriptionError : vector.jobError; }
    };
    const service = vector.service === 'watch' ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
    const state = { jobObjectId: vector.jobId, subscriptionObjectId: vector.subscriptionId, subscriptionRefObjectId: 201 };
    service.subscriptions.set(200, state);
    const result = await service.delete(200), second = await service.delete(200);
    assert.deepEqual({ result, second, calls, remaining: service.subscriptions.size, finalJobId: state.jobObjectId,
      finalSubscriptionId: state.subscriptionObjectId, finalReferenceId: state.subscriptionRefObjectId
    }, Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'service', 'subscriptionId', 'jobId', 'subscriptionError', 'jobError'].includes(key))), JSON.stringify(vector));
  }
});
