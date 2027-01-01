import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusException, S7CommPlusWriteDisabledException, S7CommPlusUnsupportedSecurityModeException, S7CommPlusSecurityMode } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('client constructors retain C# fractional timeouts and TSAP parameter limits', async () => {
  const cases = vectors.filter(v => v.kind === 'clientConstructorOptions'); assert.equal(cases.length, 20);
  for (const vector of cases) {
    const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', remoteTsap: 'A'.repeat(vector.length) });
    for (const field of ['connectTimeout', 'requestTimeout', 'disconnectTimeout', 'browseTimeout', 'legacySessionKeyRefreshInterval']) options[field] = vector.duration;
    let client;
    if (!vector.accepted) assert.throws(() => new S7CommPlusClient(options));
    else {
      client = new S7CommPlusClient(options);
      assert.equal(client.options.requestTimeout, vector.retainedDuration);
      assert.equal(client.options.requestTimeoutMilliseconds, vector.milliseconds);
      assert.equal(client.options.remoteTsapBytes.length, vector.length);
      await client.disposeAsync();
    }
  }
});

test('fractional configuration truncates connection and teardown budgets but rounds request attempts up', async () => {
  const vector = vectors.find(v => v.kind === 'clientFractionalBudgets'); assert.ok(vector);
  const options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc', connectTimeout: 1000.125, requestTimeout: 321.75, disconnectTimeout: 654.75 });
  const client = new S7CommPlusClient(options), connect = [], request = [], disconnect = [];
  client.protocolSession.connect = async (transport, sessionOptions, _signal, beforeAttempt) => {
    beforeAttempt?.(); connect.push(transport.connectTimeout, sessionOptions.requestTimeoutMilliseconds);
    const wire = client.protocolSession.createTransport(transport);
    Object.defineProperty(wire, 'isConnected', { value: true });
    client.protocolSession.setRequestTimeout(sessionOptions.requestTimeoutMilliseconds);
  };
  client.protocolSession.getCpuInfo = async () => { request.push(client.protocolSession.requestTimeoutMilliseconds); return { result: 0, cpuInfo: {} }; };
  client.protocolSession.tryDisconnect = async timeout => { disconnect.push(timeout); return 0; };
  await client.connectAsync(); await client.getCpuInfoAsync();
  const restored = client.protocolSession.requestTimeoutMilliseconds;
  await client.disconnectAsync();
  assert.deepEqual({ connect, request, disconnect, restored }, Object.fromEntries(Object.entries(vector).filter(([key]) => key !== 'kind')));
  await client.disposeAsync();
});

test('session options match C# defaults, validation and millisecond truncation', () => {
  const defaults = vectors.find(v => v.kind === 'clientOptionsDefaults');
  assert.ok(defaults);
  const options = new S7CommPlusClientOptions();
  for (const [key, value] of Object.entries(defaults)) {
    if (key !== 'kind') assert.equal(options[key[0].toLowerCase() + key.slice(1)], value, key);
  }
  const validation = vectors.filter(v => v.kind === 'clientOptionsValidation');
  assert.equal(validation.length, 31);
  for (const v of validation) {
    const candidate = new S7CommPlusClientOptions(); candidate.address = 'plc'; candidate[v.property] = v.value;
    if (v.threw) assert.throws(() => candidate.validate(), `${v.property}: ${v.value}`);
    else assert.doesNotThrow(() => candidate.validate(), `${v.property}: ${v.value}`);
  }
  const timeouts = vectors.filter(v => v.kind === 'clientOptionsTimeout');
  assert.equal(timeouts.length, 9);
  for (const v of timeouts) {
    for (const property of ['connectTimeout', 'requestTimeout', 'disconnectTimeout', 'browseTimeout', 'legacySessionKeyRefreshInterval']) {
      options[property] = v.duration;
      if (v.threw) assert.throws(() => options[property + 'Milliseconds']);
      else assert.equal(options[property + 'Milliseconds'], v.milliseconds);
    }
  }
});

test('certificate checks match C# validation and defensive copies across security modes and backends', () => {
  const cases = vectors.filter(v => v.kind === 'certificateOptions');
  assert.equal(cases.length, 64);
  for (const v of cases) {
    const pin = v.length === null ? null : new Uint8Array(v.length);
    const options = Object.assign(new S7CommPlusClientOptions(), {
      address: 'plc', securityMode: v.mode, tlsBackend: v.backend,
      serverCertificateSha256Pin: pin, serverCertificateValidator: v.validator ? () => true : null,
    });
    if (pin) { pin[0] = 1; options.serverCertificateSha256Pin[1] = 2; }
    assert.equal(options.serverCertificateSha256Pin?.every(b => b === 0) ?? null, v.cloned);
    if (v.threw) assert.throws(() => options.validate());
    else assert.doesNotThrow(() => options.validate());
  }
});

test('legacy fingerprint composition follows C# overrides, key trimming and family selection', () => {
  const cases = vectors.filter(v => v.kind === 'clientOptionsFingerprint'); assert.equal(cases.length, 120);
  for (const v of cases) {
    const options = new S7CommPlusClientOptions(); options.legacyPublicKeyId = v.key;
    options.legacyPublicKeyFingerprintOverride = v.fingerprintOverride;
    assert.equal(options.getLegacyPublicKeyFingerprint(v.fingerprint), v.result);
  }
});

test('options clone preserves callbacks and logger while validation respects disabled renewal', () => {
  const options = new S7CommPlusClientOptions(); options.address = 'plc';
  const logger = { log() {} }, resolver = () => new Uint8Array([1]);
  options.logger = logger; options.legacyPublicKeyResolver = resolver;
  options.legacySessionKeyRefreshEnabled = false; options.legacySessionKeyRefreshInterval = 0;
  options.validate(); const clone = options.clone();
  assert.notEqual(clone, options); assert.deepEqual(clone, options);
  assert.equal(clone.logger, logger); assert.equal(clone.legacyPublicKeyResolver, resolver);
  clone.address = 'other'; assert.equal(options.address, 'plc');
  clone.logger = null; clone.validate(); assert.equal(typeof clone.logger.log, 'function');
  clone.legacySessionKeyRefreshEnabled = true; assert.throws(() => clone.validate());
  options.remoteTsap = 'Aé😀'; assert.deepEqual([...options.remoteTsapBytes], [65, 63, 63, 63]);
});

test('remaining exception classes match C# operation, error code and transient status', () => {
  const cases = vectors.filter(v => v.kind === 'clientException'); assert.equal(cases.length, 2);
  for (const v of cases) {
    const error = v.className === 'S7CommPlusWriteDisabledException' ? new S7CommPlusWriteDisabledException('plc:102')
      : new S7CommPlusUnsupportedSecurityModeException(S7CommPlusSecurityMode.Auto, 'plc:102', 'unsupported');
    assert.ok(error instanceof S7CommPlusException); assert.equal(error.name, v.className);
    for (const property of ['Operation', 'Endpoint', 'ErrorCode', 'IsTransient', 'Message'])
      assert.equal(error[property[0].toLowerCase() + property.slice(1)], v[property]);
    if ('securityMode' in error) assert.equal(error.securityMode, S7CommPlusSecurityMode.Auto);
  }
});
