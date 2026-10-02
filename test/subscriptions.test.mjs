import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusSubscription, S7CommPlusSubscriptionOptions, S7CommPlusSubscriptionState as State, S7CommPlusException } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('Subscription options match C# validation and cloning', () => {
  const cases = vectors.filter(v => v.kind === 'subscriptionOptions'); assert.equal(cases.length, 60);
  for (const v of cases) {
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { initialCreditLimit: v.initial, creditLimitStep: v.step, cycleTimeMilliseconds: 0 });
    if (v.valid) options.validate(v.requireCycle); else assert.throws(() => options.validate(v.requireCycle));
    assert.equal(options.notificationTimeoutMilliseconds, v.timeout); assert.equal(options.deleteOnStop, v.deleteOnStop);
    const clone = options.clone(); clone.initialCreditLimit = 12; assert.equal(options.initialCreditLimit, v.initial);
  }
  const options = new S7CommPlusSubscriptionOptions(); options.validate(true);
  options.notificationTimeout = 0; assert.throws(() => options.validate(false));
  options.notificationTimeout = 2147483648; options.validate(false); assert.throws(() => options.notificationTimeoutMilliseconds);
  options.notificationTimeout = 0.9; assert.equal(options.notificationTimeoutMilliseconds, 0);
  options.maxConsecutiveTimeoutsBeforeFault = -1; assert.throws(() => options.validate(false));
});

test('Subscription completion, stopping, fault and late listeners match C# lifecycle', async () => {
  const cases = vectors.filter(v => v.kind === 'subscriptionLifecycle'); assert.equal(cases.length, 3);
  for (const v of cases) {
    const subscription = new S7CommPlusSubscription(), states = [], errors = [];
    subscription.on('stateChanged', e => states.push(`${State[e.oldState]}>${State[e.newState]}`));
    subscription.on('communicationError', e => errors.push(e.exception.errorCode));
    let entered; const ready = new Promise(resolve => { entered = resolve; });
    subscription.start(async signal => {
      entered();
      if (v.mode === 'stop') await new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
      if (v.mode === 'fault') throw new S7CommPlusException('Subscribe', 'PLC', 42, true, 'test failure');
    });
    await ready;
    if (v.mode === 'stop') await subscription.stopAsync();
    else if (v.mode === 'fault') await assert.rejects(subscription.completion, S7CommPlusException);
    else await subscription.completion;
    await subscription.stopAsync();
    let lateError = 0;
    if (v.mode === 'fault') {
      await new Promise(resolve => subscription.on('communicationError', e => { lateError = e.exception.errorCode; resolve(); }));
      subscription.markFaulted(new S7CommPlusException('Subscribe', 'PLC', 99, false, 'duplicate'));
    }
    assert.deepEqual(states, v.states); assert.deepEqual(errors, v.errors); assert.equal(lateError, v.lateError);
    assert.equal(State[subscription.state], v.state); assert.equal(subscription.faultException?.errorCode ?? null, v.fault);
    assert.equal(subscription.isStopRequested, v.stopped); await subscription.disposeAsync();
  }
});

test('Cancelling a stop wait does not cancel completion observation or cleanup', async () => {
  const subscription = new S7CommPlusSubscription(); let finish;
  subscription.start(() => new Promise(resolve => { finish = resolve; }));
  await Promise.resolve();
  const controller = new AbortController(); const waiting = subscription.stopAsync(controller.signal);
  controller.abort(); await assert.rejects(waiting, { name: 'AbortError' });
  assert.equal(subscription.state, State.Stopping); assert.ok(subscription.stopToken.aborted);
  finish(); await subscription.stopAsync(); assert.equal(subscription.state, State.Stopped);
});

test('pre-cancelled stop waits prioritize already-settled completion exactly as C#', async () => {
  const cases = vectors.filter(vector => vector.kind === 'cancelledSubscriptionStop'); assert.equal(cases.length, 5);
  for (const vector of cases) {
    const subscription = new S7CommPlusSubscription(); let entered, finish;
    const ready = new Promise(resolve => { entered = resolve; });
    const finishing = new Promise(resolve => { finish = resolve; });
    if (vector.mode !== 'created') {
      subscription.start(async () => {
        entered();
        if (vector.mode === 'pending') await finishing;
        if (vector.mode === 'fault') throw new S7CommPlusException('Subscribe', 'PLC', 42, true, 'fault');
        if (vector.mode === 'unexpected') throw new Error('unexpected');
      });
      await ready;
      if (vector.mode !== 'pending') { try { await subscription.completion; } catch {} }
    }
    const controller = new AbortController(); controller.abort(); let result = 'none';
    try { await subscription.stopAsync(controller.signal); }
    catch (error) { result = error.name === 'AbortError' ? 'cancelled' : 'failure'; }
    assert.equal(result, vector.result, vector.mode);
    assert.equal(State[subscription.state], vector.afterStop, vector.mode);
    finish(); try { await subscription.completion; } catch {}
    assert.equal(State[subscription.state], vector.state, vector.mode);
    assert.equal(subscription.faultException?.errorCode ?? null, vector.fault);
    assert.equal(subscription.isStopRequested, vector.stopped);
  }
});
