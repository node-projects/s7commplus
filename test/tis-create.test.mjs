import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, S7CommPlusTisWatchRequest, S7CommPlusTisTraceRequest } from '../dist/index.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';

test('TIS creation matches C# rejected/partial responses, request bytes, lifecycle stages and failure cleanup', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'tisServiceCreate');
  assert.equal(cases.length, 48);
  for (const vector of cases) {
    const calls = []; let replyIndex = 0, disconnections = 0;
    const send = async request => {
      const writer = new Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex'));
      const reply = vector.replies[replyIndex++]; assert.ok(reply, JSON.stringify(vector));
      if (reply.hex !== null) session.receivedPdu = new Reader(Buffer.from(reply.hex, 'hex'));
      return reply.result;
    };
    const session = { sessionId: 1, sessionId2: 0x12345678, sendFunction: send, sendFunctionAndWait: send,
      checkResponse() { return vector.checkResult; },
      async deleteObject(id) { calls.push('delete:' + id); return id === 100 ? 90 : 91; },
      async disconnectTransport() { disconnections++; calls.push('disconnect'); }
    };
    const watch = vector.flavor === 'watch';
    const service = watch ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
    const request = Object.assign(watch ? new S7CommPlusTisWatchRequest() : new S7CommPlusTisTraceRequest(), {
      requestBlob: Buffer.from([1, 2]), triggerBlob: Buffer.from([3]), jobName: 'Job測試',
      ...(!watch ? { interpretationBlob: Buffer.from([4, 5]), clientData: Buffer.from([6]), largeBufferSizeUsed: 4096,
        useContinuingJob: vector.flavor === 'continuing' } : {})
    });
    const result = await service.create(vector.mode === 'null' ? null : request);
    assert.equal(replyIndex, vector.replies.length, JSON.stringify(vector));
    assert.deepEqual({ result: result.result, id: result.subscriptionObjectId, stage: request.lastLifecycleStage,
      diagnostic: service.lastDiagnostic, remaining: service.subscriptions.size, disconnections, calls },
      Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'flavor', 'mode', 'replies', 'checkResult'].includes(key))), JSON.stringify(vector));
  }
});
