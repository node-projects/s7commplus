import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  S7CommPlusSubscription, S7CommPlusSubscriptionOptions, S7CommPlusException,
  S7CommPlusSubscriptionErrorEventArgs, S7CommPlusTagNotificationEventArgs,
  S7CommPlusAlarmNotificationEventArgs, S7CommPlusTagNotification,
  S7CommPlusAlarmNotification, S7CommPlusTagSubscription, S7CommPlusAlarmSubscription,
  S7CommPlusAlarmSubscriptionWithSnapshot, Notification,
} from '../dist/index.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_SHARED_SUBSCRIPTION_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const cases = (kind, count) => { const result = vectors.filter(v => v.kind === kind); assert.equal(result.length, count); return result; };
const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null, objectName: error.objectName ?? null };
const capture = action => { try { action(); return null; } catch (error) { return error; } };
const driverError = code => new S7CommPlusException('Subscribe', 'PLC', code, true, 'Subscription failure.');

test('Shared subscription options match exact C# validation order, checked conversion and memberwise cloning', () => {
  for (const v of cases('sharedSubscriptionOption', 144)) {
    const options = new S7CommPlusSubscriptionOptions(), value = Number(v.value);
    if (v.field === 'mask') Object.assign(options, {
      cycleTimeMilliseconds: value & 1 ? 0 : 1, notificationTimeout: value & 2 ? 0 : 0.0001,
      initialCreditLimit: value & 4 ? 0 : 1, creditLimitStep: value & 8 ? -1 : 1,
      maxConsecutiveTimeoutsBeforeFault: value & 16 ? -1 : 1, deleteOnStop: false,
    });
    else options[({ cycle: 'cycleTimeMilliseconds', timeout: 'notificationTimeout', initial: 'initialCreditLimit', step: 'creditLimitStep', threshold: 'maxConsecutiveTimeoutsBeforeFault' })[v.field]] = v.field === 'timeout' ? value / 10000 : value;
    assert.deepEqual(fault(capture(() => options.validate(v.requireCycle))), v.validation, `${v.field}:${v.value}:${v.requireCycle}`);
    let timeout = null;
    assert.deepEqual(fault(capture(() => { timeout = options.notificationTimeoutMilliseconds; })), v.timeoutError);
    assert.equal(timeout, v.timeout);
    const clone = options.clone();
    assert.equal(clone === options, v.same); assert.equal(Object.keys(options).every(key => Object.is(options[key], clone[key])), v.cloneMatches);
    clone.initialCreditLimit = 12; assert.equal(options.initialCreditLimit, v.retainedInitial);
  }
});

test('Shared subscription constructors and publication preserve named C# null faults', () => {
  for (const v of cases('sharedSubscriptionGuard', 12)) {
    const error = capture(() => {
      switch (v.operation) {
        case 'errorArgs': new S7CommPlusSubscriptionErrorEventArgs(null); break;
        case 'tagArgs': new S7CommPlusTagNotificationEventArgs(null); break;
        case 'alarmArgs': new S7CommPlusAlarmNotificationEventArgs(null); break;
        case 'tagNotification': new S7CommPlusTagNotification(0n, 0, 0, null); break;
        case 'alarmNotification': new S7CommPlusAlarmNotification(0n, 0, 0, 0, null); break;
        case 'tagSubscription': new S7CommPlusTagSubscription(null); break;
        case 'snapshot': new S7CommPlusAlarmSubscriptionWithSnapshot(null, null); break;
        case 'startNull': new S7CommPlusSubscription().start(null); break;
        case 'alarmPublishNull': new S7CommPlusAlarmSubscription(null, 0).publish(null); break;
        default: {
          const notification = new Notification(2);
          if (v.operation === 'tagValuesNull') notification.values = null;
          if (v.operation === 'tagReturnsNull') notification.returnValues = null;
          new S7CommPlusTagSubscription(new Map()).publish(v.operation === 'tagPublishNull' ? null : notification);
        }
      }
    });
    assert.deepEqual(fault(error), v.error, v.operation);
  }
});

test('Shared fault publication matches C# partial state, listener failures and duplicate suppression', () => {
  for (const v of cases('sharedSubscriptionMarkFault', 80)) {
    const subscription = new S7CommPlusSubscription(), events = [];
    const injection = Object.assign(new Error('Listener failure.'), { name: 'InvalidOperationException' });
    subscription.setState(v.state);
    subscription.on('stateChanged', args => {
      events.push(`state:${args.oldState}:${args.newState}:${args.exception?.errorCode ?? 'null'}`);
      if (v.handler === 'throwState') throw injection;
    });
    if (v.handler !== 'none') subscription.on('communicationError', args => {
      events.push(`error:${args.exception.errorCode}`); if (v.handler === 'throwError') throw injection;
    });
    const seed = driverError(41), input = v.nullFault ? null : driverError(42);
    if (v.oldFault) subscription.fault = seed;
    const error = capture(() => subscription.markFaulted(input));
    assert.deepEqual({ error: fault(error), sameFailure: error === injection, events, finalState: subscription.state,
      faultCode: subscription.faultException?.errorCode ?? null, retainedInput: input !== null && subscription.faultException === input,
      retainedSeed: subscription.faultException === seed }, {
      error: v.error, sameFailure: v.sameFailure, events: v.events, finalState: v.finalState, faultCode: v.faultCode,
      retainedInput: v.retainedInput, retainedSeed: v.retainedSeed,
    }, `${v.state}:${v.oldFault}:${v.nullFault}:${v.handler}`);
  }
});

test('Subscription disposal matches C# token ownership, failed cleanup and restart behavior', async () => {
  for (const v of cases('sharedSubscriptionDisposal', 5)) {
    const subscription = new S7CommPlusSubscription(), saved = subscription.stopToken, events = [];
    subscription.on('stateChanged', args => events.push(`${args.oldState}>${args.newState}`));
    let entered; const ready = new Promise(resolve => { entered = resolve; });
    if (v.mode !== 'created') {
      subscription.start(async signal => {
        entered();
        if (v.mode === 'stop') await new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
        if (v.mode === 'fault') throw driverError(42);
        if (v.mode === 'unexpected') throw Object.assign(new Error('Callback failure.'), { name: 'InvalidOperationException' });
      });
      await ready; if (v.mode !== 'stop') { try { await subscription.completion; } catch {} }
    }
    let disposalError = null; try { await subscription.disposeAsync(); } catch (error) { disposalError = error; }
    const stateAfterDispose = subscription.state, tokenError = capture(() => subscription.stopToken);
    let invoked = 0;
    const startError = capture(() => subscription.start(async () => { invoked++; }));
    let completionError = null; try { await subscription.completion; } catch (error) { completionError = error; }
    assert.deepEqual({ disposalError: fault(disposalError), stateAfterDispose, tokenError: fault(tokenError), startError: fault(startError),
      completionError: fault(completionError), invoked, events, finalState: subscription.state, faultCode: subscription.faultException?.errorCode ?? null,
      stopped: subscription.isStopRequested, savedCanceled: saved.aborted }, {
      disposalError: v.disposalError, stateAfterDispose: v.stateAfterDispose, tokenError: v.tokenError, startError: v.startError,
      completionError: v.completionError, invoked: v.invoked, events: v.events, finalState: v.finalState, faultCode: v.faultCode,
      stopped: v.stopped, savedCanceled: v.savedCanceled,
    }, v.mode);
  }
});

test('Late communication error replay retains C# sender and contains discarded-task failures', async () => {
  const [v] = cases('sharedSubscriptionReplayFailure', 1), subscription = new S7CommPlusSubscription(), error = driverError(42);
  subscription.markFaulted(error);
  let delivered; const ready = new Promise(resolve => { delivered = resolve; });
  let sameSender = false, sameFault = false;
  const callerFailed = capture(() => subscription.on('communicationError', function (args) {
    sameSender = this === subscription; sameFault = args.exception === error; delivered(); throw new Error('Replay failure.');
  })) !== null;
  await ready; await Promise.resolve();
  assert.deepEqual({ sameSender, sameFault, callerFailed, state: subscription.state, faultCode: subscription.faultException?.errorCode },
    { sameSender: v.sameSender, sameFault: v.sameFault, callerFailed: v.callerFailed, state: v.state, faultCode: v.faultCode });
});

test('Alarm replay failure ends the discarded C# replay task at the first queued notification', async () => {
  const [v] = cases('sharedSubscriptionAlarmReplayFailure', 1), subscription = new S7CommPlusAlarmSubscription(null, 0);
  for (const sequence of [1, 2]) { const notification = new Notification(2); notification.notificationSequenceNumber = sequence; subscription.publish(notification); }
  let delivered; const ready = new Promise(resolve => { delivered = resolve; });
  let sameSender = false, count = 0, firstSequence = 0;
  const callerFailed = capture(() => subscription.on('notificationReceived', function (args) {
    sameSender = this === subscription; count++; firstSequence = args.notification.sequenceNumber;
    delivered(); throw new Error('Replay failure.');
  })) !== null;
  await ready; await Promise.resolve();
  assert.deepEqual({ sameSender, callerFailed, count, firstSequence }, { sameSender: v.sameSender, callerFailed: v.callerFailed, count: v.count, firstSequence: v.firstSequence });
});

test('Alarm snapshots share C# empty list while retaining supplied list and subscription', () => {
  const [v] = cases('sharedSubscriptionSnapshotOwnership', 1), subscription = new S7CommPlusAlarmSubscription(null, 0);
  const first = new S7CommPlusAlarmSubscriptionWithSnapshot(null, subscription), second = new S7CommPlusAlarmSubscriptionWithSnapshot(null, subscription);
  const supplied = [], suppliedSnapshot = new S7CommPlusAlarmSubscriptionWithSnapshot(supplied, subscription);
  assert.deepEqual({ sharedEmpty: first.activeAlarms === second.activeAlarms, retainedList: supplied === suppliedSnapshot.activeAlarms,
    retainedSubscription: first.subscription === subscription }, { sharedEmpty: v.sharedEmpty, retainedList: v.retainedList, retainedSubscription: v.retainedSubscription });
});
