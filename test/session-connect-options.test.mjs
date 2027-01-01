import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { readFileSync } from 'node:fs';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions, S7CommPlusConnectionException, S7CommPlusSecurityMode } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_SESSION_CONNECT_OPTIONS_VECTORS ?? new URL('./parity-vectors.json', import.meta.url)));
const fault = error => error == null ? null : { type: error.name, message: error.message, code: error.errorCode ?? null, operation: error.operation ?? null };
async function refusedPort() {
  const listener = net.createServer(); await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve));
  const port = listener.address().port; await new Promise(resolve => listener.close(resolve)); return port;
}

test('options Connect matches the actual C# refused-socket branches, status returns, retained modes and throwing loggers', async () => {
  const cases = vectors.filter(v => v.kind === 'sessionConnectOptions'); assert.equal(cases.length, 182);
  for (const v of cases) {
    const port = await refusedPort(), logs = [], session = new S7CommPlusProtocolSession();
    session.setRequestTimeout(711); session.negotiatedSecurityMode = v.seed;
    const injection = v.loggerMode === 'raw' ? Object.assign(new Error('Logger failure.'), { name: 'InvalidOperationException' })
      : new S7CommPlusConnectionException('Logger', 'retained', S7Consts.errS7CommPlusLegacyAuthentication, true, 'Logger failure.');
    const options = v.mode == null ? null : Object.assign(new S7CommPlusClientOptions(), { address: '127.0.0.1', port,
      remoteTsap: v.remote, securityMode: v.mode, connectTimeout: 1000, requestTimeout: 321, disconnectTimeout: 654,
      negotiatedSecurityMode: v.optionSeed, logger: { log(level, message, error) {
        logs.push({ level, message: message.replace(`127.0.0.1:${port}`, '127.0.0.1:<port>'), error: error?.message ?? null });
        if (v.loggerMode !== 'none') throw injection;
      } } });
    let result = null, failure = null;
    try { result = await session.connect(options); } catch (error) { failure = error; }
    try {
      assert.deepEqual({ result, connected: session.isConnected, readTimeout: session.requestTimeoutMilliseconds,
        negotiated: session.negotiatedSecurityMode, optionsNegotiated: options?.negotiatedSecurityMode ?? null,
        logs, fault: fault(failure), retained: failure === injection },
        Object.fromEntries(Object.entries(v).filter(([key]) => !['kind', 'mode', 'remote', 'seed', 'optionSeed', 'loggerMode'].includes(key))),
        `${v.mode}:${v.remote}:${v.seed}:${v.optionSeed}:${v.loggerMode}`);
    } finally { await session.disconnect(1000); }
  }
});

test('unexpected connector and callback exceptions escape without fallback or status conversion', async () => {
  const session = new S7CommPlusProtocolSession(), options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc' });
  let legacy = 0; session.connectLegacyChallenge = async () => { legacy++; return 0; };
  const raw = new Error('Unexpected TLS decoder failure.');
  session.initializeTlsServerSession = async () => { throw raw; };
  await assert.rejects(session.connect(options), error => error === raw); assert.equal(legacy, 0);
  const callback = new S7CommPlusConnectionException('Callback', 'retained', S7Consts.errTCPConnectionFailed, true, 'Callback failure.');
  await assert.rejects(session.connect({ address: 'plc', port: 102, localTsap: 0x600, remoteTsap: options.remoteTsapBytes,
    connectTimeout: 1000 }, options, undefined, () => { throw callback; }), error => error === callback);
  assert.equal(legacy, 0);
  // Invalid security modes return before unrelated option getters are consumed.
  options.securityMode = 4; options.connectTimeout = Infinity;
  assert.equal(await session.connect(options), S7Consts.errCliInvalidParams);
  assert.equal(await session.connect(null), S7Consts.errCliInvalidParams);
  options.connectTimeout = 1000; options.securityMode = S7CommPlusSecurityMode.LegacyChallenge;
  session.connectLegacyChallenge = async () => { throw callback; };
  await assert.rejects(session.connect(options), error => error === callback);
});

test('ConnectAndSetNegotiatedMode publishes request timeouts and mode only for a successful status', async () => {
  for (const mode of [S7CommPlusSecurityMode.Tls, S7CommPlusSecurityMode.LegacyChallenge, S7CommPlusSecurityMode.Auto]) {
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', securityMode: mode, connectTimeout: 1000, requestTimeout: 321 });
    const session = new S7CommPlusProtocolSession(), calls = [], logs = [];
    session.negotiatedSecurityMode = S7CommPlusSecurityMode.LegacyChallenge;
    options.logger = { log(level, message, error) { logs.push({ level, message, error }); } };
    session.initializeTlsServerSession = async () => { calls.push('tls'); if (mode === S7CommPlusSecurityMode.Auto)
      throw new S7CommPlusConnectionException('Connect', 'plc', S7Consts.errTCPConnectionFailed, true, 'Refused.'); };
    session.connectLegacyChallenge = async () => { calls.push('legacy'); return 0; };
    session.tryDisconnect = async () => { calls.push('disconnect'); return S7Consts.errTCPConnectionReset; };
    assert.equal(await session.connect(options), 0);
    assert.deepEqual(calls, mode === S7CommPlusSecurityMode.Tls ? ['tls'] : mode === S7CommPlusSecurityMode.LegacyChallenge ? ['legacy'] : ['tls', 'disconnect', 'legacy']);
    const expectedMode = mode === S7CommPlusSecurityMode.Tls ? mode : S7CommPlusSecurityMode.LegacyChallenge;
    assert.equal(session.negotiatedSecurityMode, expectedMode); assert.equal(options.negotiatedSecurityMode, expectedMode);
    assert.equal(session.requestTimeoutMilliseconds, 321);
    assert.equal(logs.length, mode === S7CommPlusSecurityMode.Auto ? 1 : 0);
    if (logs.length) { assert.ok(logs[0].message.includes(`failed with ${S7Consts.errTCPConnectionFailed};`)); assert.equal(logs[0].error, undefined); }
  }
});
