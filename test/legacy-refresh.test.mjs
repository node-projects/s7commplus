import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

function configuration() { const options = new S7CommPlusClientOptions(); options.address = 'plc'; options.legacySessionKeyRefreshInterval = 60000; return options; }
function authentication() { return { keyFamily: 3, publicKey: Buffer.alloc(64, 0x55), sessionKey: Buffer.alloc(24, 0x66), keyBlob: Buffer.alloc(216) }; }
function fixture(t, hooks = {}) {
  const session = new NativeProtocolSession({ readTimeout: 100, endpoint: 'plc', disconnect() {}, ...hooks });
  const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 100 });
  Object.defineProperty(wire, 'isConnected', { configurable: true, get: () => true });
  session.legacyAuthentication = authentication(); session.setSessionIds(42, 43);
  t.after(() => session.disconnectTransport()); return session;
}
function snapshot(session, originalKey) {
  return { generation: session.legacySessionKeyRefreshGeneration, interval: session.legacySessionKeyRefreshIntervalMilliseconds,
    family: session.legacySessionKeyFamily, timer: session.legacySessionKeyRefreshTimer !== undefined,
    endpoint: session.legacySessionKeyRefreshEndpoint ?? null, publicKey: session.legacySessionPublicKey?.toString('hex') ?? null,
    detached: session.legacySessionPublicKey !== originalKey };
}
function wait(promise) {
  return new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error('callback did not run')), 2000);
    promise.then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); }); });
}

test('legacy timer generations, option snapshots, disabled starts and repeated stops match actual C# lifecycle', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'legacyRefreshLifecycle');
  assert.equal(cases.length, 40);
  for (const vector of cases) {
    const session = new NativeProtocolSession({ readTimeout: 100 }), options = configuration(), key = Buffer.alloc(64, 0x55);
    session.legacySessionKeyRefreshGeneration = vector.initialGeneration; options.legacySessionKeyRefreshEnabled = vector.enabled;
    options.legacySessionKeyRefreshInterval = vector.interval;
    try {
      session.startLegacySessionKeyRefresh(options, 3, key); key[0] = 0x99;
      assert.deepEqual(snapshot(session, key), vector.started);
      session.stopLegacySessionKeyRefresh(); assert.deepEqual(snapshot(session, key), vector.stopped);
      session.stopLegacySessionKeyRefresh(); assert.deepEqual(snapshot(session, key), vector.stoppedAgain);
    } finally { session.stopLegacySessionKeyRefresh(); }
  }
});

test('refresh snapshots options/public key and uses the shared operation queue', async t => {
  const operations = [], session = fixture(t, { async runSessionOperation(operation, action) { operations.push(operation); await action(); } });
  const options = configuration(), publicKey = session.legacyAuthentication.publicKey;
  let receivedKey, family;
  session.legacyChallenge.renewLegacySessionKey = async (keyFamily, key) => { family = keyFamily; receivedKey = Buffer.from(key); return 0; };
  session.startLegacySessionKeyRefresh(options); publicKey[0] = 0x99; options.legacySessionKeyRefreshInterval = 5;
  const generation = session.legacySessionKeyRefreshGeneration, previousTimer = session.legacySessionKeyRefreshTimer;
  await session.refreshLegacySessionKeyCore(generation);
  assert.equal(family, 3); assert.deepEqual(receivedKey, Buffer.alloc(64, 0x55)); assert.deepEqual(operations, ['RefreshLegacySessionKey']);
  assert.equal(session.legacySessionKeyRefreshGeneration, generation); assert.equal(session.legacySessionKeyRefreshIntervalMilliseconds, 60000);
  assert.notEqual(session.legacySessionKeyRefreshTimer, previousTimer);
});

test('legacy refresh failure diagnostics and cleanup match actual C# timer entry points', async t => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyRefreshFailure');
  assert.equal(cases.length, 7);
  for (const vector of cases) {
    const session = fixture(t, { receiveFailed() { throw new Error('refresh cleanup must own its transport'); } });
    const wire = session.isoTransport, levels = []; let sends = 0, closes = 0;
    Object.defineProperty(wire, 'isConnected', { configurable: true, get: () => vector.mode !== 'disconnected' });
    const originalClose = wire.close.bind(wire);
    wire.close = () => { closes++; originalClose(); };
    if (vector.mode === 'noDigest') session.legacyAuthentication = undefined;
    session.lastErrorDetail = 'existing detail';
    const failure = message => { const error = new Error(message); error.name = 'InvalidOperationException'; return error; };
    const options = configuration(); options.logger = { log(level) {
      if (level === 'debug') return;
      levels.push(level);
      if (vector.mode === 'loggerFailure') throw failure('logger failure');
    } };
    session.legacyChallenge.renewLegacySessionKey = async () => {
      sends++; session.lastError = 0;
      if (['renewalThrows', 'loggerFailure'].includes(vector.mode)) throw failure('renewal failure');
      return S7Consts.errTCPDataSend;
    };
    session.startLegacySessionKeyRefresh(options, 3, Buffer.alloc(64));
    const generation = session.legacySessionKeyRefreshGeneration;
    if (vector.mode === 'noPublicKey') session.legacySessionPublicKey = undefined;
    await session.refreshLegacySessionKey(vector.mode === 'stale' ? generation - 1 : generation);
    assert.deepEqual({ sends, closes, lastError: session.lastError, detail: session.lastErrorDetail, levels,
      clientPresent: session.isoTransport !== undefined, timerPresent: session.legacySessionKeyRefreshTimer !== undefined,
      digestActive: session.legacyDigestActive, generationChange: session.legacySessionKeyRefreshGeneration - generation },
    Object.fromEntries(Object.entries(vector).filter(([key]) => !['kind', 'mode'].includes(key))), vector.mode);
  }
});

test('old callbacks queued across session replacement cannot renew or reschedule the new session', async t => {
  let resume;
  const session = fixture(t, { runSessionOperation(operation, action) { return new Promise(resolve => { resume = async () => { await action(); resolve(); }; }); } });
  let renewals = 0; session.legacyChallenge.renewLegacySessionKey = async () => { renewals++; return 0; };
  session.startLegacySessionKeyRefresh(configuration()); const generation = session.legacySessionKeyRefreshGeneration;
  const queued = session.refreshLegacySessionKeyCore(generation);
  session.clearSessionSecrets(); session.legacyAuthentication = authentication(); session.startLegacySessionKeyRefresh(configuration());
  const replacementTimer = session.legacySessionKeyRefreshTimer, replacementKey = session.legacyAuthentication.sessionKey;
  await resume(); await queued; assert.equal(renewals, 0);
  assert.equal(session.legacySessionKeyRefreshTimer, replacementTimer); assert.equal(session.legacyAuthentication.sessionKey, replacementKey);
});

test('a failed old in-flight renewal cannot close the replacement session', async t => {
  const session = fixture(t); let finish;
  session.legacyChallenge.renewLegacySessionKey = () => new Promise(resolve => { finish = resolve; });
  session.startLegacySessionKeyRefresh(configuration()); const oldGeneration = session.legacySessionKeyRefreshGeneration;
  const refreshing = session.refreshLegacySessionKeyCore(oldGeneration);
  session.clearSessionSecrets(); session.legacyAuthentication = authentication(); session.startLegacySessionKeyRefresh(configuration());
  const wire = session.isoTransport, timer = session.legacySessionKeyRefreshTimer, key = session.legacyAuthentication.sessionKey;
  finish(S7Consts.errS7CommPlusLegacyAuthentication); await refreshing;
  assert.equal(session.isoTransport, wire); assert.equal(session.legacySessionKeyRefreshTimer, timer);
  assert.equal(session.legacyAuthentication.sessionKey, key); assert.deepEqual(key, Buffer.alloc(24, 0x66)); assert.equal(session.lastError, 0);
});

test('invalid, stopped and disconnected timer callbacks perform no protocol work', async t => {
  const session = fixture(t); let renewals = 0;
  session.legacyChallenge.renewLegacySessionKey = async () => { renewals++; return 0; };
  session.startLegacySessionKeyRefresh(configuration()); const generation = session.legacySessionKeyRefreshGeneration;
  for (const state of [undefined, null, 'generation', NaN, 0.5, 0x100000000 + generation, generation - 1]) await session.refreshLegacySessionKey(state);
  session.stopLegacySessionKeyRefresh(); await session.refreshLegacySessionKey(generation);
  session.startLegacySessionKeyRefresh(configuration()); session.closeTransport(); await session.refreshLegacySessionKey(session.legacySessionKeyRefreshGeneration);
  assert.equal(renewals, 0); assert.equal(session.legacySessionKeyRefreshTimer, undefined);
});

test('renewal failure stops the timer, clears keys and releases active receive/notification waits', async t => {
  const session = fixture(t), key = session.legacyAuthentication.sessionKey;
  session.legacyChallenge.renewLegacySessionKey = async () => S7Consts.errS7CommPlusLegacyAuthentication;
  session.startLegacySessionKeyRefresh(configuration()); const raw = session.receiveNextS7plusPdu(60000), notification = session.waitForNotification(42, 60000);
  await session.refreshLegacySessionKey(session.legacySessionKeyRefreshGeneration);
  assert.equal((await raw).result, S7Consts.errTCPNotConnected); assert.equal((await notification).result, S7Consts.errTCPNotConnected);
  assert.equal(session.isoTransport, undefined); assert.equal(session.legacySessionKeyRefreshTimer, undefined);
  assert.equal(session.legacyAuthentication, undefined); assert.deepEqual(key, Buffer.alloc(24));
});

test('timer exceptions, including logger failures, preserve diagnostics and cannot escape as unhandled rejections', async t => {
  for (const loggerThrows of [false, true]) {
    const session = fixture(t), options = configuration(), failure = new Error(loggerThrows ? 'logger failed' : 'renewal failed');
    if (loggerThrows) options.logger = { log(level) { if (level === 'information') throw failure; } };
    session.legacyChallenge.renewLegacySessionKey = async () => { if (!loggerThrows) throw failure; return 0; };
    session.startLegacySessionKeyRefresh(options); await session.refreshLegacySessionKey(session.legacySessionKeyRefreshGeneration);
    assert.equal(session.lastError, loggerThrows ? S7Consts.errS7CommPlusLegacyAuthentication : 0);
    if (loggerThrows) assert.match(session.lastErrorDetail, new RegExp(failure.message));
    else assert.equal(session.lastErrorDetail, '');
    assert.equal(session.isoTransport, undefined); assert.equal(session.legacySessionKeyRefreshTimer, undefined);
  }
});

test('real refresh timers are one-shot and reschedule only after the previous renewal completes', async t => {
  const session = fixture(t), options = configuration(); options.legacySessionKeyRefreshInterval = 10;
  let release, announceFirst, announceSecond, renewals = 0;
  const held = new Promise(resolve => { release = resolve; });
  const first = new Promise(resolve => { announceFirst = resolve; }), second = new Promise(resolve => { announceSecond = resolve; });
  session.legacyChallenge.renewLegacySessionKey = async () => { renewals++; (renewals === 1 ? announceFirst : announceSecond)(); await held; return 0; };
  session.startLegacySessionKeyRefresh(options); await wait(first); await delay(25); assert.equal(renewals, 1);
  release(); await wait(second); session.stopLegacySessionKeyRefresh(); await delay(25); assert.equal(renewals, 2);
});
