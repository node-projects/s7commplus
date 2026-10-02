import { S7CommPlusTraceReference } from '../dist/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusConnectionException, S7CommPlusSubscriptionOptions,
  S7CommPlusTagSubscription, S7CommPlusAlarmSubscription, S7CommPlusTisWatchSubscription, S7CommPlusTisTraceSubscription,
  S7CommPlusTisWatchNotification, S7CommPlusTisTraceNotification, Notification,
} from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { mockConnectedSession } from './helpers/connected-client.mjs';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_SUBSCRIPTION_CLIENT_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const cases = (kind, count) => { const result = vectors.filter(v => v.kind === kind); assert.equal(result.length, count); return result; };
const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null,
  operation: error.operation ?? null, code: error.errorCode ?? null, transient: error.isTransient ?? null, cause: error.cause?.message ?? null };
const rawError = message => Object.assign(new Error(message), { name: 'InvalidOperationException' });

function connected(port = 12345) {
  const options = new S7CommPlusClientOptions(); Object.assign(options, { writeEnabled: true, autoReconnect: false, address: 'plc', port, requestTimeout: 200, disconnectTimeout: 1000 });
  const logs = []; options.logger = { log(level, message, error) { logs.push({ level, message, error: error?.message ?? null }); } };
  const client = new S7CommPlusClient(options); mockConnectedSession(client);
  client.protocolSession.createTransport({ address: 'unused', port: 102, localTsap: 0x600,
    remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
  client.protocolSession.lastErrorDetail = 'loop detail';
  return { client, logs };
}

test('Subscription creation guards match C# before options, disposal or connection checks', async () => {
  for (const v of cases('subscriptionClientCreationGuard', 40)) {
    const client = new S7CommPlusClient({ enableWrites: true, address: 'plc' }); if (v.disposed) await client.disposeAsync();
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: v.invalidOptions ? 0 : 5000 });
    let error = null, connectCalls = 0, createCalls = 0;
    client.connectCore = async () => { connectCalls++; throw new Error('Unexpected connect'); };
    for (const name of ['createTagSubscription', 'createAlarmSubscription', 'createTisWatchSubscription', 'createTisTraceSubscription'])
      client.protocolSession[name] = async () => { createCalls++; throw new Error('Unexpected create'); };
    try {
      switch (v.operation) {
        case 'tagNull': await client.subscribeTagsAsync(null, options); break;
        case 'tagEmpty': await client.subscribeTagsAsync([], options); break;
        case 'tagEntryNull': await client.subscribeTagsAsync([null], options); break;
        case 'watchNull': await client.openBlockOnlineViewAsync(null, options); break;
        case 'traceNull': await client.openTisTraceAsync(null, options); break;
        case 'snapshotNull': await client.subscribeAlarmsWithSnapshotAsync(null, options); break;
        case 'snapshotSame': await client.subscribeAlarmsWithSnapshotAsync(client, options); break;
        case 'languageNegative': await client.subscribeAlarmsAsync([0, -1], 0, options); break;
        case 'textLanguageNegative': await client.subscribeAlarmsAsync([0], -1, options); break;
        case 'bothNegative': await client.subscribeAlarmsAsync([-1], -1, options); break;
      }
    } catch (caught) { error = caught; }
    assert.deepEqual({ fault: fault(error), connectCalls, createCalls }, { fault: v.fault, connectCalls: v.connectCalls, createCalls: v.createCalls }, `${v.operation}:${v.disposed}:${v.invalidOptions}`);
    await client.disposeAsync();
  }
});

test('All four subscription client wrappers match C# wait arguments, listener failure order and cleanup', async () => {
  for (const v of cases('subscriptionClientLoop', 240)) {
    const { client, logs } = connected(), calls = [], events = [];
    const subscription = v.flavor === 'tag' ? new S7CommPlusTagSubscription(new Map()) : v.flavor === 'alarm' ? new S7CommPlusAlarmSubscription(null, 0)
      : v.flavor === 'watch' ? new S7CommPlusTisWatchSubscription(null) : new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42));
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: 12.3456, creditLimitStep: 17 });
    const injection = rawError('Listener failure.');
    const original = v.mode === 'typed' ? new S7CommPlusConnectionException('Original', 'retained', S7Consts.errCliAccessDenied, false, 'Typed wait failure.') : rawError('Raw wait failure.');
    const event = name => { events.push(name); if (v.handler === name) throw injection; };
    client.on('communicationError', () => event('clientError'));
    client.on('connectionStateChanged', args => { events.push(`client:${args.newState}`); if (v.handler === 'clientState') throw injection; });
    subscription.on('communicationError', () => event('subscriptionError'));
    subscription.on('stateChanged', args => { events.push(`subscription:${args.newState}`); if (v.handler === 'subscriptionState') throw injection; });
    subscription.on('notificationReceived', () => event('notification'));
    const wait = async (id, timeout, step) => {
      calls.push(`wait:${id}:${timeout}:${step ?? 'none'}`);
      if (v.mode === 'typed' || v.mode === 'raw') throw original;
      // StopAsync executes its state transition synchronously before returning a Promise.
      // C# similarly returns a faulted Task when the state listener throws.
      void subscription.stopAsync().catch(() => {});
      const notification = v.flavor === 'watch' ? new S7CommPlusTisWatchNotification(0n, 0, 0, null, null, null, null)
        : v.flavor === 'trace' ? new S7CommPlusTisTraceNotification(0n, 0, 0, null, null, null, null) : new Notification(2);
      return { result: v.mode === 'status' ? S7Consts.errCliInvalidParams : 0, notifications: v.mode === 'empty' ? null : [notification] };
    };
    const waitMethod = ({ tag: 'waitForTagSubscriptionNotifications', alarm: 'waitForAlarmNotifications', watch: 'waitForTisWatchNotifications', trace: 'waitForTisTraceNotifications' })[v.flavor];
    client.protocolSession[waitMethod] = wait;
    const deleteName = ({ tag: 'TagSubscription', alarm: 'AlarmSubscription', watch: 'TisWatchSubscription', trace: 'TisTraceSubscription' })[v.flavor];
    client.protocolSession[`delete${deleteName}`] = async () => { calls.push(`delete:${client.protocolSession.readTimeout}`); return v.deleteError ? S7Consts.errCliInvalidParams : 0; };
    let error = null;
    try { await client[`run${({ tag: 'Tag', alarm: 'Alarm', watch: 'TisWatch', trace: 'TisTrace' })[v.flavor]}SubscriptionLoopAsync`](subscription, options, 42); }
    catch (caught) { error = caught; }
    assert.deepEqual({ calls, events, logs, fault: fault(error), sameInjection: error === injection, sameOriginal: error === original,
      subscriptionFault: fault(subscription.faultException), retainedFault: error !== null && error === subscription.faultException,
      state: client.state, subscriptionState: subscription.state, stopped: subscription.isStopRequested },
    Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'flavor', 'mode', 'handler', 'deleteError'].includes(key))), `${v.flavor}:${v.mode}:${v.handler}:${v.deleteError}`);
    client.removeAllListeners(); client.close();
  }
});

test('Private subscription loop nulls fail at the same C# consuming operation', async () => {
  for (const v of cases('subscriptionClientLoopGuard', 10)) {
    const { client } = connected(102); client.protocolSession.lastErrorDetail = '';
    const subscription = v.missing === 'subscription' ? null : new S7CommPlusTisTraceSubscription(new S7CommPlusTraceReference("tis-object:0000002A", "Trace", 42));
    const options = v.missing === 'options' ? null : Object.assign(new S7CommPlusSubscriptionOptions(), { deleteOnStop: v.flavor === 'delete' });
    const wait = v.missing === 'wait' ? null : async () => { throw rawError('wait failure'); };
    let error = null;
    try {
      if (v.flavor === 'delete') await client.tryDeleteSubscriptionAsync('Delete', subscription, options, async () => 0);
      else if (v.flavor === 'trace') await client.runTisTraceSubscriptionLoopAsync(subscription, options, 42);
      else if (v.flavor === 'watch') await client.runTisWatchLoopAsync('Wait', subscription, options, wait, () => {});
      else await client.runSubscriptionLoopAsync('Wait', subscription, options, wait, () => {});
    } catch (caught) { error = caught; }
    assert.deepEqual({ fault: fault(error), state: client.state, subscriptionState: subscription?.state ?? null },
      { fault: v.fault, state: v.state, subscriptionState: v.subscriptionState }, `${v.flavor}:${v.missing}`);
    client.close();
  }
});
