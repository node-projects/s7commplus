import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, S7CommPlusTisResultModel } from '../dist/index.js';
import { S7CommPlusTisWatchSubscriptionService } from '../dist/services/tis-watch-subscription-service.js';
import { S7CommPlusTisTraceSubscriptionService } from '../dist/services/tis-trace-subscription-service.js';

test('TIS polling matches actual C# fallback requests, diagnostics, credit failures and sequence wrap', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(vector => vector.kind === 'tisServicePoll');
  assert.equal(cases.length, 40);
  for (const vector of cases) {
    const calls = []; let replyIndex = 0;
    const send = async request => {
      const writer = new Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex'));
      const reply = vector.replies[replyIndex++]; assert.ok(reply, JSON.stringify(vector));
      if (reply.hex !== null) session.receivedPdu = new Reader(Buffer.from(reply.hex, 'hex'));
      return reply.result;
    };
    const session = { sessionId: 1, sessionId2: 0x12345678, sendFunction: send, sendFunctionAndWait: send, checkResponse: () => 0,
      async waitForNotification(id, timeout) { calls.push(`wait:${id}:${timeout}`); return { result: 77, notification: null }; }
    };
    const service = vector.service === 'watch' ? new S7CommPlusTisWatchSubscriptionService(session) : new S7CommPlusTisTraceSubscriptionService(session);
    const state = { jobObjectId: vector.jobId, subscriptionObjectId: 200, subscriptionRefObjectId: vector.referenceId,
      pollSequenceNumber: vector.initialSequence, resultModel: new S7CommPlusTisResultModel() };
    service.subscriptions.set(200, state);
    const rounds = [];
    for (let i = 0; i < 2; i++) {
      const start = BigInt(Date.now()) * 10000n + 621355968000000000n;
      const result = await service.waitForNotifications(200, 50);
      const end = BigInt(Date.now()) * 10000n + 621355968000000000n;
      for (const notification of result.notifications) assert.ok(notification.timestamp >= start && notification.timestamp <= end);
      rounds.push({ result: result.result, diagnostic: service.lastDiagnostic,
        notifications: result.notifications.map(notification => ({ sequence: notification.sequenceNumber, tick: notification.creditTick,
          jobEnabled: notification.jobEnabled, credit: notification.notificationCredit, raw: notification.rawResult.toString('hex'),
          large: vector.service === 'trace' ? notification.rawLargeBuffer.toString('hex') : null })) });
    }
    assert.equal(replyIndex, vector.replies.length);
    assert.deepEqual({ rounds, calls, finalSequence: state.pollSequenceNumber },
      { rounds: vector.rounds, calls: vector.calls, finalSequence: vector.finalSequence }, JSON.stringify(vector));
  }
});
