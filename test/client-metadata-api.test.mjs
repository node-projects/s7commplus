import { mockConnectedSession } from './helpers/connected-client.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { S7CommPlusClient, S7CommPlusBrowseOptions, S7CommPlusException, S7CommPlusConnectionException } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { S7CommPlusAlarm, S7CommPlusTextListCatalog, S7CommPlusSubscriptionOptions } from '../dist/index.js';
test('public browse snapshots array options and throws typed native failures', async () => {
  const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client); const calls = [];
  client.protocolSession.browser.browse = async expand => { calls.push(expand); return { result: 0, varInfoList: [] }; };
  await client.browseAsync();
  const options = Object.assign(new S7CommPlusBrowseOptions(), { expandPrimitiveArrayElements: true });
  const pending = client.browseAsync(options); options.expandPrimitiveArrayElements = false; await pending;
  assert.deepEqual(calls, [false, true]);
  client.protocolSession.browser.browse = async () => ({ result: S7Consts.errTCPNotConnected, varInfoList: [] });
  await assert.rejects(client.browseAsync(), error => error instanceof S7CommPlusException && error.errorCode === S7Consts.errTCPNotConnected);
  client.close();
});
test('public metadata APIs return domain values, empty structure defaults and typed comment parse errors', async () => {
  const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client);
  for (const [method, field] of [['getCpuInfo', 'cpuInfo'], ['getCpuState', 'cpuState'], ['getCpuCycleTime', 'cycleTime'],
    ['getCpuMemoryUsage', 'memoryUsage'], ['getCpuCultureInfo', 'cultureInfo'], ['browseBlocks', 'exploreData'], ['getBlockContent', 'blockContent']]) {
    const expected = field === 'exploreData' ? [] : { test: method };
    client.metadata[method] = async () => ({ result: 0, [field]: expected });
    assert.equal(await client[method + 'Async'](), expected);
  }
  client.metadata.getPlcStructureXml = async () => ({ result: 0, plcStructure: null });
  assert.equal((await client.getPlcStructureXmlAsync()).xml, ''); assert.deepEqual(await client.browseBlockStructureAsync(), []);
  assert.throws(() => client.getSymbolCommentsAsync(0), RangeError);
  client.metadata.getSymbolComments = async () => { throw new Error('malformed XML'); };
  await assert.rejects(client.getSymbolCommentsAsync(1), error => error instanceof S7CommPlusConnectionException
    && error.errorCode === S7Consts.errIsoInvalidPDU && error.cause.message === 'malformed XML');
  client.close();
});
test('GetActiveAlarmsAsync overloads select languages, filter null alarms and forward text-list resolution', async () => {
  const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client);
  const alarm = new S7CommPlusAlarm(), calls = [];
  const catalog = new S7CommPlusTextListCatalog([], []);
  catalog.resolveText = (name, value, language) => `${name}:${value}:${language}`;
  client.alarmBrowse.getActiveAlarms = async (languageId, resolver) => {
    calls.push([languageId, resolver?.('List7', 42n, languageId) ?? null]); return { result: 0, alarmList: [null, alarm, null] };
  };
  for (const args of [[], [1031], [catalog], [1033, catalog], [null], [1036, null]])
    assert.deepEqual(await client.getActiveAlarmsAsync(...args), [alarm]);
  assert.deepEqual(calls, [[0, null], [1031, null], [0, 'List7:42:0'], [1033, 'List7:42:1033'], [0, null], [1036, null]]);
  for (const language of [-1, NaN, 1.5, 0x80000000]) assert.throws(() => client.getActiveAlarmsAsync(language), RangeError);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(client.getActiveAlarmsAsync(controller.signal), /abort/i);
  await assert.rejects(client.getActiveAlarmsAsync(catalog, controller.signal), /abort/i);
  await assert.rejects(client.getActiveAlarmsAsync(1031, catalog, controller.signal), /abort/i);
  assert.equal(calls.length, 6);
  client.alarmBrowse.getActiveAlarms = async () => ({ result: 0, alarmList: null });
  assert.deepEqual(await client.getActiveAlarmsAsync(), []);
  client.alarmBrowse.getActiveAlarms = async () => ({ result: S7Consts.errIsoInvalidPDU, alarmList: [] });
  await assert.rejects(client.getActiveAlarmsAsync(), error => error instanceof S7CommPlusException && error.operation === 'GetActiveAlarms' && error.errorCode === S7Consts.errIsoInvalidPDU);
  client.close();
});
test('GetTextListsAsync snapshots language collections, validates UInt16 LCIDs and returns catalog defaults', async () => {
  const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client);
  const catalog = new S7CommPlusTextListCatalog([1031], []), calls = [];
  client.textLists.getTextLists = async languages => { calls.push(languages); return { result: 0, catalog }; };
  const languages = [1031, 1033], pending = client.getTextListsAsync(languages); languages[0] = 999;
  assert.equal(await pending, catalog); await client.getTextListsAsync(); await client.getTextListsAsync(null);
  assert.deepEqual(calls, [[1031, 1033], [], []]);
  for (const language of [-1, NaN, 1.5, 65536]) assert.throws(() => client.getTextListsAsync([language]), RangeError);
  const controller = new AbortController(); controller.abort();
  await assert.rejects(client.getTextListsAsync(controller.signal), /abort/i);
  await assert.rejects(client.getTextListsAsync([1031], controller.signal), /abort/i);
  client.textLists.getTextLists = async () => ({ result: 0, catalog: null });
  assert.equal(await client.getTextListsAsync(), S7CommPlusTextListCatalog.empty);
  client.textLists.getTextLists = async () => ({ result: S7Consts.errIsoInvalidPDU, catalog });
  await assert.rejects(client.getTextListsAsync(), error => error instanceof S7CommPlusException && error.operation === 'GetTextLists');
  client.close();
});

test('alarm subscription overloads select CPU languages, single LCIDs and explicit text catalogs', async () => {
  const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client);
  const options = Object.assign(new S7CommPlusSubscriptionOptions(), { initialCreditLimit: 23 });
  const catalog = new S7CommPlusTextListCatalog([], []); catalog.resolveText = (name, value, language) => `${name}:${value}:${language}`;
  const signal = new AbortController().signal, creates = [], loops = [];
  client.metadata.getCpuCultureInfo = async () => ({ result: 0, cultureInfo: { languageIds: [0, 1031, 2057, 1036, 1033] } });
  client.alarmSubscriptions.create = async (languages, credit) => { creates.push([[...languages], credit]); return { result: 0, subscriptionObjectId: 42 }; };
  client.runAlarmSubscriptionLoopAsync = async (subscription, clonedOptions, objectId) => { loops.push([clonedOptions, objectId]); };
  const cases = [
    [[], [1031, 2057, 1036], 1031, 10, false],
    [[options, signal], [1031, 2057, 1036], 1031, 23, false],
    [[1033, options, signal], [1033], 1033, 23, false],
    [[1033, catalog, options, signal], [1033], 1033, 23, true],
    [[[1031, 1033], 1033, options, signal], [1031, 1033], 1033, 23, false],
    [[[1031, 1033], 1033, catalog, options, signal], [1031, 1033], 1033, 23, true],
    [[1033, null, options, signal], [1033], 1033, 23, false],
    [[1033, null, signal], [1033], 1033, 10, false],
    [[null, 0, null, options, signal], [1031, 2057, 1036], 1031, 23, false],
    [[[1031], 0, null, options], [1031], 1031, 23, false],
    [[[1031]], [1031], 1031, 10, false],
  ];
  for (const [args, languages, textLanguage, credit, hasCatalog] of cases) {
    const subscription = await client.subscribeAlarmsAsync(...args);
    assert.deepEqual(subscription.languageIds, languages); assert.equal(subscription.alarmTextLanguageId, textLanguage);
    assert.deepEqual(creates.at(-1), [languages, credit]);
    assert.equal(subscription.textListResolver?.('List7', 42n, textLanguage) ?? null, hasCatalog ? `List7:42:${textLanguage}` : null);
    assert.notEqual(loops.at(-1)[0], options); assert.equal(loops.at(-1)[1], 42);
    await subscription.disposeAsync();
  }
  const languages = [1033], pending = client.subscribeAlarmsAsync(languages, 0, options); languages[0] = 999; options.initialCreditLimit = 1;
  await (await pending).disposeAsync(); assert.deepEqual(creates.at(-1), [[1033], 23]);
  for (const language of [-1, NaN, 1.5, 0x80000000]) {
    await assert.rejects(client.subscribeAlarmsAsync(language), RangeError);
    await assert.rejects(client.subscribeAlarmsAsync([1033], language), RangeError);
  }
  const controller = new AbortController(); controller.abort(); const count = creates.length;
  for (const args of [[options, controller.signal], [1033, options, controller.signal], [1033, catalog, options, controller.signal],
    [[1033], 0, options, controller.signal], [[1033], 0, catalog, options, controller.signal]])
    await assert.rejects(client.subscribeAlarmsAsync(...args), /abort/i);
  assert.equal(creates.length, count); client.close();
});

test('alarm snapshot overloads create live subscription first and read through shared typed alarm API', async () => {
  const live = new S7CommPlusClient({ address: 'live' }), snapshot = new S7CommPlusClient({ address: 'snapshot' });
  mockConnectedSession(live); mockConnectedSession(snapshot);
  const options = new S7CommPlusSubscriptionOptions(), catalog = new S7CommPlusTextListCatalog([], []), alarm = new S7CommPlusAlarm();
  catalog.resolveText = (name, value, language) => `${name}:${value}:${language}`;
  const order = [], reads = [], created = [];
  live.metadata.getCpuCultureInfo = async () => ({ result: 0, cultureInfo: { languageIds: [1031, 2057] } });
  live.alarmSubscriptions.create = async () => { order.push('subscribe'); return { result: 0, subscriptionObjectId: 42 }; };
  live.runAlarmSubscriptionLoopAsync = async subscription => { created.push(subscription); };
  snapshot.alarmBrowse.getActiveAlarms = async (language, resolver) => {
    order.push('snapshot'); reads.push([language, resolver?.('List7', 42n, language) ?? null]); return { result: 0, alarmList: [null, alarm] };
  };
  const cases = [
    [[options], 1031, false], [[1033, options], 1033, false], [[1033, catalog, options], 1033, true],
    [[[1031, 1033], 1033, options], 1033, false], [[[1031, 1033], 1033, catalog, options], 1033, true],
  ];
  for (const [args, language, hasCatalog] of cases) {
    order.length = 0; const result = await live.subscribeAlarmsWithSnapshotAsync(snapshot, ...args);
    assert.deepEqual(order, ['subscribe', 'snapshot']); assert.deepEqual(result.activeAlarms, [alarm]);
    assert.equal(result.subscription, created.at(-1));
    assert.deepEqual(reads.at(-1), [language, hasCatalog ? `List7:42:${language}` : null]); await result.disposeAsync();
  }
  snapshot.alarmBrowse.getActiveAlarms = async () => ({ result: S7Consts.errIsoInvalidPDU, alarmList: [] });
  await assert.rejects(live.subscribeAlarmsWithSnapshotAsync(snapshot, 1033, options), error => error instanceof S7CommPlusException && error.operation === 'GetActiveAlarms' && error.endpoint === 'snapshot:102');
  assert.equal(created.at(-1).isStopRequested, true); live.close(); snapshot.close();
});
