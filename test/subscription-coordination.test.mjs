import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusSubscriptionOptions, S7CommPlusConnectionException,
  PlcTagInt, ItemAddress, S7CommPlusTisWatchRequest, S7CommPlusTisTraceRequest, S7CommPlusTisResultModel,
  S7CommPlusTisWatchPointModel, S7CommPlusAlarm, S7CommPlusCpuCultureInfo, Notification,
  S7CommPlusTextListCatalog, S7CommPlusTextList, S7CommPlusTextListEntry, S7CommPlusTextListScope,
} from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_SUBSCRIPTION_COORDINATION_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const cases = (kind, count) => { const result = vectors.filter(v => v.kind === kind); assert.equal(result.length, count); return result; };
const fault = error => error == null ? null : { type: error.name, message: error.message, parameter: error.paramName ?? null,
  operation: error.operation ?? null, code: error.errorCode ?? null, transient: error.isTransient ?? null, cause: error.cause?.message ?? null };
const rawError = message => Object.assign(new Error(message), { name: 'InvalidOperationException' });
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
const hex = bytes => bytes.toString('hex').toUpperCase();

async function connected(address) {
  const options = Object.assign(new S7CommPlusClientOptions(), { writeEnabled: true, address });
  const client = new S7CommPlusClient(options), session = client.protocolSession;
  session.connect = async (_config, _options, _signal, beforeAttempt) => {
    beforeAttempt?.(); const wire = session.createTransport({ address, port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
    Object.defineProperty(wire, 'isConnected', { value: true });
  };
  session.tryDisconnect = async () => 0;
  await client.connectAsync(); return client;
}

test('Queued subscription creation retains C# caller snapshots, shared tags and deep TIS model copies', async () => {
  for (const v of cases('subscriptionStartupOwnership', 4)) {
    const client = await connected('plc'), gate = deferred(), entered = deferred(), finish = deferred(), calls = [];
    client.queue = gate.promise;
    const options = Object.assign(new S7CommPlusSubscriptionOptions(), { cycleTimeMilliseconds: 123, notificationTimeout: 123.4567,
      initialCreditLimit: 23, creditLimitStep: 17, deleteOnStop: false });
    const first = new PlcTagInt('first', new ItemAddress(), 5), second = new PlcTagInt('second', new ItemAddress(), 6);
    const tags = [first, first, second], languages = [1031, 1031, 1033];
    const model = new S7CommPlusTisResultModel(); model.watchPoints.push(Object.assign(new S7CommPlusTisWatchPointModel(), { uid: 'before', rloOffset: 32 }));
    const watchRequest = Object.assign(new S7CommPlusTisWatchRequest(), { requestBlob: Buffer.from([1, 2]), triggerBlob: Buffer.from([3, 4]), jobName: 'before', resultModel: model });
    const traceRequest = Object.assign(new S7CommPlusTisTraceRequest(), { requestBlob: Buffer.from([1, 2]), triggerBlob: Buffer.from([3, 4]), interpretationBlob: Buffer.from([5, 6]), clientData: Buffer.from([7, 8]), jobName: 'before' });
    let requestCopied = false, buffersCopied = false, modelCopied = false, deletes = 0;
    client.protocolSession.createTagSubscription = async (list, cycle, credit) => { calls.push(`create:${list.length}:${cycle}:${credit}:${list[0].value}`); return { result: 0, subscriptionObjectId: 1 }; };
    client.protocolSession.createAlarmSubscription = async (ids, credit) => { calls.push(`create:${ids.join(',')}:${credit}`); return { result: 0, subscriptionObjectId: 1 }; };
    client.protocolSession.createTisWatchSubscription = async request => {
      requestCopied = request !== watchRequest; buffersCopied = request.requestBlob !== watchRequest.requestBlob && request.triggerBlob !== watchRequest.triggerBlob;
      modelCopied = request.resultModel !== model && request.resultModel.watchPoints[0] !== model.watchPoints[0];
      calls.push(`create:${hex(request.requestBlob)}:${hex(request.triggerBlob)}:${request.jobName}:${request.resultModel.watchPoints[0].uid}:${request.resultModel.watchPoints[0].rloOffset}`);
      return { result: 0, subscriptionObjectId: 1 };
    };
    client.protocolSession.createTisTraceSubscription = async request => {
      requestCopied = request !== traceRequest; buffersCopied = request.requestBlob !== traceRequest.requestBlob && request.clientData !== traceRequest.clientData;
      calls.push(`create:${hex(request.requestBlob)}:${hex(request.triggerBlob)}:${hex(request.interpretationBlob)}:${hex(request.clientData)}:${request.jobName}`);
      return { result: 0, jobObjectId: 1, subscriptionObjectId: 2 };
    };
    for (const name of ['TagSubscriptionNotifications', 'AlarmNotifications', 'TisWatchNotifications', 'TisTraceNotifications'])
      client.protocolSession[`waitFor${name}`] = async (id, timeout, step) => { calls.push(`wait:${id}:${timeout}:${step ?? 'none'}`); entered.resolve(); await finish.promise; return { result: 0, notifications: null }; };
    for (const name of ['TagSubscription', 'AlarmSubscription', 'TisWatchSubscription', 'TisTraceSubscription'])
      client.protocolSession[`delete${name}`] = async () => { deletes++; return 0; };
    const pending = v.flavor === 'tag' ? client.subscribeTagsAsync(tags, options) : v.flavor === 'alarm' ? client.subscribeAlarmsAsync(languages, 0, options)
      : v.flavor === 'watch' ? client.openBlockOnlineViewAsync(watchRequest, options) : client.openTisTraceAsync(traceRequest, options);
    tags.length = 0; languages.length = 0; first.value = 9;
    Object.assign(options, { cycleTimeMilliseconds: 999, notificationTimeout: 9000, initialCreditLimit: 79, creditLimitStep: 99, deleteOnStop: true });
    watchRequest.requestBlob[0] = 9; watchRequest.triggerBlob[0] = 9; watchRequest.jobName = 'after'; model.watchPoints[0].uid = 'after'; model.watchPoints[0].rloOffset = 99;
    traceRequest.requestBlob[0] = 9; traceRequest.triggerBlob[0] = 9; traceRequest.interpretationBlob[0] = 9; traceRequest.clientData[0] = 9; traceRequest.jobName = 'after';
    gate.resolve(); const subscription = await pending; await entered.promise;
    const stopping = subscription.stopAsync(); finish.resolve(); await stopping;
    const tagOwnership = v.flavor === 'tag' && subscription.tagsByReferenceId.size === 3 && subscription.tagsByReferenceId.get(1) === first && subscription.tagsByReferenceId.get(2) === first && subscription.tagsByReferenceId.get(3) === second;
    assert.deepEqual({ calls, requestCopied, buffersCopied, modelCopied, tagOwnership, languages: v.flavor === 'alarm' ? subscription.languageIds : null,
      modelUid: v.flavor === 'watch' ? subscription.resultModel.watchPoints[0].uid : null, state: subscription.state, deletes },
    Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'flavor'].includes(key))), v.flavor);
    await subscription.disposeAsync(); await client.disposeAsync();
  }
});

test('Alarm snapshots match C# language selection, buffered notifications, retries and cleanup ownership', async () => {
  for (const v of cases('alarmSnapshotCoordination', 120)) {
    const live = await connected('live'), snapshot = await connected('snapshot'), calls = [], events = [];
    live.protocolSession.lastErrorDetail = 'live detail'; snapshot.protocolSession.lastErrorDetail = 'snapshot detail';
    const earlyPublished = deferred(), readFinished = deferred(); let waits = 0, deletes = 0, snapshotLanguage = 0;
    live.protocolSession.getCpuCultureInfo = async () => { calls.push('culture'); return { result: 0,
      cultureInfo: v.languages === 'nullCpu' ? null : new S7CommPlusCpuCultureInfo(v.languages === 'emptyCpu' ? [] : [1031, 1031, 1033, 1036, 2057]) }; };
    live.protocolSession.createAlarmSubscription = async (ids, credit) => { calls.push(`create:${ids.join(',')}:${credit}`); return { result: 0, subscriptionObjectId: 1 }; };
    live.protocolSession.waitForAlarmNotifications = async () => {
      if (++waits === 1) { const notification = new Notification(2); notification.notificationSequenceNumber = 42; return { result: 0, notifications: [notification] }; }
      earlyPublished.resolve(); await readFinished.promise;
      await new Promise(resolve => setTimeout(resolve, 1)); return { result: S7Consts.errCliJobTimeout, notifications: null };
    };
    live.protocolSession.deleteAlarmSubscription = async () => {
      calls.push('delete'); deletes++; if (v.cleanup === 'raw') throw rawError('Cleanup failure.');
      return v.cleanup === 'status' ? S7Consts.errCliInvalidParams : 0;
    };
    const inputAlarm = new S7CommPlusAlarm(), supplied = [null, inputAlarm, null];
    const original = new S7CommPlusConnectionException('Original', 'retained', S7Consts.errCliAccessDenied, false, 'Snapshot failure.'), injection = rawError('Snapshot listener failure.');
    snapshot.on('communicationError', () => { events.push('snapshotError'); if (v.throwingListener) throw injection; });
    snapshot.on('connectionStateChanged', args => events.push(`snapshot:${args.newState}`));
    live.on('communicationError', () => events.push('liveError'));
    snapshot.protocolSession.getActiveAlarms = async language => {
      snapshotLanguage = language; calls.push('snapshot'); await earlyPublished.promise; readFinished.resolve();
      if (v.mode === 'typed') throw original; if (v.mode === 'raw') throw rawError('Snapshot failure.');
      return { result: v.mode === 'status' ? S7Consts.errCliInvalidParams : 0, alarmList: v.mode === 'null' ? null : supplied };
    };
    const catalog = new S7CommPlusTextListCatalog([1031], [new S7CommPlusTextList(7, 1031, S7CommPlusTextListScope.LanguageSpecific, [new S7CommPlusTextListEntry(42, 42, 'resolved')])]);
    let result = null, error = null;
    try { result = await live.subscribeAlarmsWithSnapshotAsync(snapshot, v.languages === 'explicit' ? [1031, 1031, 1033] : null, 0, catalog); }
    catch (caught) { error = caught; }
    const retainedAlarm = result !== null && result.activeAlarms.length === 1 && result.activeAlarms[0] === inputAlarm;
    const detachedList = result !== null && result.activeAlarms !== supplied, count = result?.activeAlarms.length ?? null; supplied.length = 0;
    let replaySequence = null, resolution = null, subscriptionState = null;
    if (result !== null) {
      const replayReady = deferred(); result.subscription.on('notificationReceived', args => { replaySequence = args.notification.sequenceNumber; replayReady.resolve(); });
      await replayReady.promise; resolution = result.subscription.textListResolver('List7', 42n, 1031);
      await result.disposeAsync(); subscriptionState = result.subscription.state;
    }
    assert.deepEqual({ calls, events, fault: fault(error), retainedOriginal: error === original, retainedInjection: error === injection,
      succeeded: result !== null, count, retainedAlarm, detachedList, replaySequence, resolution, subscriptionState, deletes,
      snapshotLanguage, liveState: live.state, snapshotState: snapshot.state },
    Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'languages', 'mode', 'cleanup', 'throwingListener'].includes(key))), `${v.languages}:${v.mode}:${v.cleanup}:${v.throwingListener}`);
    live.removeAllListeners(); snapshot.removeAllListeners(); await live.disposeAsync(); await snapshot.disposeAsync();
  }
});

test('Active alarm and text-list guards retain C# language diagnostics before disposal and connection', async () => {
  for (const v of cases('alarmMetadataGuard', 12)) {
    const client = new S7CommPlusClient({ enableWrites: true, address: 'plc' }); if (v.disposed) await client.disposeAsync();
    let error = null, connects = 0;
    client.connectCore = async () => { connects++; throw new Error('Unexpected connect'); };
    try { if (v.operation === 'active') await client.getActiveAlarmsAsync(v.language); else await client.getTextListsAsync([v.language]); }
    catch (caught) { error = caught; }
    assert.deepEqual({ fault: fault(error), connects }, { fault: v.fault, connects: v.connects }, `${v.operation}:${v.language}:${v.disposed}`);
    await client.disposeAsync();
  }
});

test('Retry event and logger failures retain C# identity, publication count and typed catch behavior', async () => {
  for (const v of cases('clientRetryCallback', 12)) {
    const options = Object.assign(new S7CommPlusClientOptions(), { writeEnabled: true, address: 'plc', port: v.port });
    const logs = []; let loggerFailure = null;
    options.logger = { log(_level, message) { logs.push(message); if (loggerFailure) throw loggerFailure; } };
    const client = new S7CommPlusClient(options), errors = [], states = [];
    client.currentState = 'connected'; Object.defineProperty(client.protocolSession, 'isConnected', { value: true });
    client.protocolSession.lastErrorDetail = 'retry detail';
    const original = v.exception === 'raw' ? rawError('Callback failure.') : new S7CommPlusConnectionException('Callback', 'retained', S7Consts.errCliAccessDenied, v.exception === 'transient', 'Callback failure.');
    let reads = 0, error = null;
    client.protocolSession.getCpuInfo = async () => { reads++; return { result: S7Consts.errCliJobTimeout, cpuInfo: null }; };
    client.on('communicationError', args => { errors.push(args.exception.errorCode); if (v.stage === 'event') throw original; });
    client.on('connectionStateChanged', args => states.push(args.newState));
    if (v.stage === 'logger') loggerFailure = original;
    try { await client.getCpuInfoAsync(); } catch (caught) { error = caught; }
    assert.deepEqual({ reads, errors, states, logs, fault: fault(error), retainedOriginal: error === original, state: client.state },
      Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'stage', 'exception', 'port'].includes(key))), `${v.stage}:${v.exception}:${v.port}`);
    loggerFailure = null; client.removeAllListeners(); client.close();
  }
});
