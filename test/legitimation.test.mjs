import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { LegitimationCrypto } from '../dist/legitimation/legitimation-crypto.js';
import { Reader, Writer, Ids, Functioncode, Opcode, ValueStruct, ValueWString, ValueUDInt, ValueUSIntArray, ValueBlob, ValueInt, ValueBool } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { createHash } from 'node:crypto';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
test('legitimation payload, rolled keys and CBC ciphertext match C# for passwords and Unicode usernames', () => {
  const cases = vectors.filter(v => v.kind === 'legitimationPayload'); assert.equal(cases.length, 12);
  for (const v of cases) {
    const payload = NativeProtocolSession.buildLegitimationPayload(v.password, v.username);
    assert.equal(payload.toString('hex'), v.payload);
    const key = LegitimationCrypto.sha256(Buffer.from(Array.from({ length: 32 }, (_, i) => i)));
    assert.equal(key.toString('hex'), v.key);
    const iv = Buffer.from(Array.from({ length: 16 }, (_, i) => i * 7));
    assert.equal(LegitimationCrypto.encryptAesCbc(payload, key, iv).toString('hex'), v.encrypted);
    assert.equal(LegitimationCrypto.encryptAesCbc(payload, LegitimationCrypto.sha256(key), iv).toString('hex'), v.secondEncrypted);
  }
});
test('unsupported firmware/device errors match the current C# legitimation routine', () => {
  const cases = vectors.filter(v => v.kind === 'legitimationFirmwareFailure'); assert.equal(cases.length, 6);
  for (const v of cases) assert.equal(NativeProtocolSession.parseLegitimationFirmware(v.version).result, v.result);
});
test('supported firmware selects legacy and modern schemes at C# family thresholds', () => {
  for (const [device, version, legacy] of [['510', '2.9', true], ['510', '3.1', false], ['214', '4.3', true], ['214', '4.7', false], ['212-1HG50-0XB0', '1.0', false], ['672', '21.9', true]]) {
    assert.deepEqual(NativeProtocolSession.parseLegitimationFirmware(`1;6ES7 ${device};V${version}`), { result: 0, legacy });
  }
});

test('firmware parsing matches actual C# classification for Unicode, line endings and Int32 overflow', () => {
  const cases = vectors.filter(vector => vector.kind === 'legitimationFirmwareClassification'); assert.equal(cases.length, 54);
  for (const vector of cases) {
    const result = NativeProtocolSession.parseLegitimationFirmware(vector.version, vector.allowOldFirmware);
    assert.equal(result.result, vector.supported ? 0 : vector.result, JSON.stringify(vector.version));
  }
});

function version(text = '1;6ES7 510;V3.1') {
  const value = new ValueStruct(Ids.LID_SessionVersionStruct); value.addStructElement(Ids.LID_SessionVersionSystemPAOMString, new ValueWString(text)); return value;
}
function reply(request, value, status = 0n, integrityDelta = 0) {
  const body = new Writer();
  if (request.functionCode === Functioncode.GetVarSubStreamed) { body.u8(0); value.serialize(body); }
  body.vlq((request.sequenceNumber + request.integrityId + integrityDelta) >>> 0);
  return new Reader(new Writer().u8(request.protocolVersion).u8(Opcode.Response).u16(0).u16(request.functionCode).u16(0)
    .u16(request.sequenceNumber).u8(0x34).vlq(status, 64).bytes(body.build()).build());
}
function fixture(options = {}) {
  const requests = []; let disconnects = 0, session;
  session = new NativeProtocolSession({ sessionId: 42, readTimeout: 100, disconnect() { disconnects++; }, async exchange(request) {
    session.prepareRequest(request); requests.push(request);
    if (options.exchange) return options.exchange(request, requests.length);
    if (request.functionCode === Functioncode.GetVarSubStreamed)
      return reply(request, request.address === Ids.EffectiveProtectionLevel ? new ValueUDInt(options.accessLevel ?? 2)
        : new ValueUSIntArray(options.challenge ?? Array.from({ length: 20 }, (_, i) => i * 7)));
    return reply(request, null, options.status ?? 0n);
  } });
  session.serverSessionVersion = version(options.version);
  return { session, requests, get disconnects() { return disconnects; } };
}
function requestHex(request) { const writer = new Writer(); request.serialize(writer); return writer.build().toString('hex'); }

test('password legitimation preserves C# acceptance of integrity differences in all three response phases', async () => {
  for (const modern of [false, true]) {
    for (const mismatchStep of [1, 2, 3]) {
      const source = fixture({ version: modern ? '1;6ES7 510;V3.1' : '1;6ES7 510;V2.9',
        exchange(request, step) {
          const value = request.functionCode === Functioncode.GetVarSubStreamed
            ? request.address === Ids.EffectiveProtectionLevel ? new ValueUDInt(2) : new ValueUSIntArray(Array(20).fill(42)) : null;
          return reply(request, value, 0n, step === mismatchStep ? 1 : 0);
        } });
      if (modern) source.session.omsSecret = Buffer.alloc(32, 55);
      assert.equal(await source.session.legitimate('password', modern ? 'operator' : ''), 0);
      assert.equal(source.requests.length, 3); assert.equal(source.disconnects, 0);
      assert.equal(source.session.sessionId, 42);
      source.session.clearSessionSecrets();
    }
  }
});

test('modern native legitimation matches full C# write requests and rolls the owned key on repeated logins', async () => {
  const cases = vectors.filter(vector => vector.kind === 'legitimationPayload' && vector.password !== ''); assert.equal(cases.length, 9);
  for (const vector of cases) {
    const { session, requests } = fixture(); const initialSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    session.omsSecret = initialSecret;
    assert.equal(await session.legitimate(vector.password, vector.username), 0);
    assert.deepEqual(requests.map(request => request.address), [Ids.EffectiveProtectionLevel, Ids.ServerSessionRequest, Ids.Legitimate]);
    assert.equal(requestHex(requests[2]), vector.request); assert.equal(session.omsSecret.toString('hex'), vector.key);
    assert.deepEqual(initialSecret, Buffer.alloc(32)); const firstKey = session.omsSecret;
    assert.equal(await session.legitimate(vector.password, vector.username), 0);
    assert.equal(requestHex(requests[5]), vector.secondRequest); assert.deepEqual(firstKey, Buffer.alloc(32));
    session.clearSessionSecrets(); assert.equal(session.omsSecret, undefined);
  }
});

test('legacy password legitimation uses SHA1 XOR challenge and ignores the username like C#', async () => {
  const challenge = Array.from({ length: 20 }, (_, i) => i * 7);
  for (const username of ['', 'operator']) {
    const { session, requests } = fixture({ version: '1;6ES7 510;V2.9', challenge });
    assert.equal(await session.legitimate('päss🔑', username), 0); const request = requests[2];
    assert.equal(request.address, Ids.ServerSessionResponse); assert.ok(request.value instanceof ValueUSIntArray);
    assert.deepEqual(request.value.getValue(), [...createHash('sha1').update('päss🔑', 'utf8').digest()].map((byte, i) => byte ^ challenge[i]));
    assert.equal(session.omsSecret, undefined);
  }
});

test('protection-level checks occur without a password and full access does not request a challenge', async () => {
  for (const [accessLevel, password] of [[0, 'pw'], [1, 'pw'], [2, ''], [255, '']]) {
    const { session, requests } = fixture({ accessLevel });
    assert.equal(await session.legitimate(password), 0); assert.equal(requests.length, 1);
    assert.equal(requests[0].address, Ids.EffectiveProtectionLevel); assert.equal(session.omsSecret, undefined);
  }
});

test('session legitimation reports missing connection/version and firmware failures without sending requests', async () => {
  const offline = new NativeProtocolSession({ readTimeout: 100 }); assert.equal(await offline.legitimate('pw'), S7Consts.errTCPNotConnected);
  offline.setSessionIds(42, 43); assert.equal(await offline.legitimate('pw'), S7Consts.errCliFirmwareNotSupported);
  for (const vector of vectors.filter(vector => vector.kind === 'legitimationFirmwareFailure')) {
    const { session, requests } = fixture({ version: vector.version });
    assert.equal(await session.legitimate('pw'), vector.result); assert.equal(requests.length, 0);
  }
  const { session, requests } = fixture(); session.serverSessionVersion = undefined;
  assert.equal(await session.legitimate(version('1;6ES7 510;V2.9'), ''), 0); assert.equal(requests.length, 1);
});

test('invalid legacy challenge sizes disconnect the transport while retaining C# protocol state', async () => {
  for (const [firmware, size] of [['2.9', 19], ['2.9', 21]]) {
    const state = fixture({ version: `1;6ES7 510;V${firmware}`, challenge: Array(size).fill(42) });
    const secret = Buffer.alloc(32, 0x55); state.session.omsSecret = secret;
    assert.equal(await state.session.legitimate('pw'), S7Consts.errIsoInvalidPDU);
    assert.equal(state.requests.length, 2); assert.equal(state.disconnects, 1); assert.equal(state.session.sessionId, 42);
    assert.ok(state.session.serverSessionVersion); assert.equal(state.session.omsSecret, secret);
    assert.deepEqual(secret, Buffer.alloc(32, 0x55));
  }
});

test('modern challenge boundaries retain C# key rolling, exceptions, session state and request bytes', async () => {
  const cases = vectors.filter(v => v.kind === 'legitimationChallenge'); assert.equal(cases.length, 6);
  for (const v of cases) {
    const state = fixture({ version: '1;6ES7 510;V3.1', challenge: Array.from({ length: v.length }, (_, i) => i * 7) });
    state.session.omsSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    let result = null, failure;
    try { result = await state.session.legitimateNew('password', 'operator'); } catch (error) { failure = error; }
    assert.equal(result, v.result, `length ${v.length}`);
    assert.equal(failure?.name ?? null, v.errorType); assert.equal(failure?.message ?? null, v.message);
    assert.equal(state.disconnects, v.closes); assert.equal(state.session.sessionId, v.sessionId);
    assert.equal(state.session.omsSecret.toString('hex'), v.key);
    assert.deepEqual(state.requests.map(requestHex), v.requests);
  }
});

test('login failures retain C# session IDs, version, key and protocol error state after transport cleanup', async () => {
  const cases = vectors.filter(v => v.kind === 'legitimationCleanup'); assert.equal(cases.length, 9);
  for (const v of cases) {
    const state = fixture(); state.session.setSessionIds(42, 43);
    const serverVersion = state.session.serverSessionVersion;
    state.session.omsSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    const requests = [];
    // Replay the C# send primitive's return/error state separately from I/O.
    state.session.sendFunctionAndWait = async request => {
      state.session.prepareRequest(request); requests.push(requestHex(request)); state.session.lastError = 0;
      if ((v.mode === 'challengeSendError' && requests.length === 1) || (v.mode === 'responseSendError' && requests.length === 2)) return S7Consts.errTCPDataSend;
      state.session.receivedPdu = reply(request, request.functionCode === Functioncode.GetVarSubStreamed
        ? new ValueUSIntArray(Array.from({ length: v.mode === 'short' ? 19 : 20 }, (_, i) => i * 7)) : null,
        request.functionCode === Functioncode.SetVariable && v.mode === 'denied' ? 0x8000n : 0n);
      return 0;
    };
    const result = v.modern ? await state.session.legitimateNew('password', 'operator') : await state.session.legitimateLegacy('password');
    assert.equal(result, v.result); assert.deepEqual(requests, v.requests);
    assert.equal(state.disconnects, v.closes); assert.equal(state.session.sessionId, v.sessionId); assert.equal(state.session.sessionId2, v.sessionId2);
    assert.equal(state.session.serverSessionVersion !== undefined, v.hasVersion); assert.equal(state.session.serverSessionVersion, serverVersion);
    assert.equal(state.session.omsSecret.toString('hex'), v.key); assert.equal(state.session.lastError, v.lastError);
  }
});

test('wrong authentication value types retain C# cast/dereference exceptions and session state', async () => {
  const cases = vectors.filter(v => v.kind === 'legitimationMalformed'); assert.equal(cases.length, 14);
  for (const v of cases) {
    const value = v.valueKind === 'null' ? null : v.valueKind === 'boolean' ? new ValueBool(true) : v.valueKind === 'number'
      ? v.path === 'protection' ? new ValueInt(1) : new ValueUDInt(1)
      : v.path === 'firmware' ? new ValueUSIntArray([1]) : new ValueWString('wrong');
    const state = fixture(); state.session.setSessionIds(42, 43);
    const server = state.session.serverSessionVersion;
    if (v.path === 'firmware') {
      if (v.valueKind === 'missing') server.elements.delete(Ids.LID_SessionVersionSystemPAOMString);
      else server.elements.set(Ids.LID_SessionVersionSystemPAOMString, value);
    }
    state.session.omsSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    state.session.sendFunctionAndWait = async request => {
      state.session.prepareRequest(request); state.requests.push(request);
      state.session.receivedPdu = reply(request, value); state.session.lastError = 0; return 0;
    };
    let result = null, failure;
    try {
      result = v.path === 'modern' ? await state.session.legitimateNew('password', 'operator')
        : v.path === 'legacy' ? await state.session.legitimateLegacy('password') : await state.session.legitimate('password', 'operator');
    } catch (error) { failure = error; }
    assert.equal(result, v.result); assert.equal(failure?.name ?? null, v.errorType); assert.equal(failure?.message ?? null, v.message);
    assert.deepEqual(state.requests.map(requestHex), v.requests); assert.equal(state.disconnects, v.closes);
    assert.equal(state.session.sessionId, v.sessionId); assert.equal(state.session.sessionId2, v.sessionId2);
    assert.equal(state.session.omsSecret.toString('hex'), v.key); assert.equal(state.session.serverSessionVersion, server);
    assert.equal(state.session.lastError, v.lastError);
  }
});

test('signed 16-bit login status and failures preserve C# denial/cleanup behavior', async () => {
  for (const status of [0n, 32767n, 32768n, 65535n, 65536n, 0x100008000n]) {
    const state = fixture({ status, version: '1;6ES7 510;V2.9' }); const denied = BigInt.asIntN(16, status) < 0n;
    assert.equal(await state.session.legitimate('pw'), denied ? S7Consts.errCliAccessDenied : 0);
    assert.equal(state.disconnects, denied ? 1 : 0); assert.equal(state.session.sessionId, 42);
  }
  const failure = Object.assign(new Error('authentication connection reset'), { code: 'ECONNRESET' });
  const state = fixture({ exchange() { throw failure; } });
  assert.equal(await state.session.legitimate('pw'), S7Consts.errTCPConnectionReset); assert.equal(state.disconnects, 1);
  assert.equal(state.session.lastErrorDetail, failure.message); assert.equal(state.session.sessionId, 42);
});

test('invalid-length OMS secrets are replaced through the owned TLS exporter and then rolled', async () => {
  const session = new NativeProtocolSession({ readTimeout: 100, disconnect() {} }); session.setSessionIds(42, 43); session.serverSessionVersion = version();
  const wire = session.createTransport({ address: '127.0.0.1', port: 102, localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 100 });
  let exports = 0, sends = 0;
  const exporterSecret = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
  wire.exporter = () => { exports++; return Buffer.from(exporterSecret); };
  wire.send = (payload, protocolVersion) => {
    sends++; const reader = new Reader(payload); reader.u8(); reader.u16(); const fn = reader.u16(); reader.u16(); const sequence = reader.u16();
    const body = new Writer();
    if (fn === Functioncode.GetVarSubStreamed) { body.u8(0); (sends % 3 === 1 ? new ValueUDInt(2) : new ValueUSIntArray(Array(20).fill(42))).serialize(body); }
    const integrity = fn === Functioncode.GetVarSubStreamed ? sends - Math.floor(sends / 3) : sends / 3;
    body.vlq(sequence + integrity);
    session.onDataReceived(new Writer().u8(protocolVersion).u8(Opcode.Response).u16(0).u16(fn).u16(0).u16(sequence).u8(0x34).vlq(0).bytes(body.build()).build());
  };
  const invalidSecret = Buffer.alloc(31, 0x55); session.omsSecret = invalidSecret;
  assert.equal(await session.legitimate('pw'), 0); assert.equal(exports, 1); assert.deepEqual(invalidSecret, Buffer.alloc(31));
  const firstKey = LegitimationCrypto.sha256(exporterSecret); assert.deepEqual(session.omsSecret, firstKey);
  assert.equal(await session.legitimate('pw'), 0); assert.equal(exports, 1); assert.deepEqual(session.omsSecret, LegitimationCrypto.sha256(firstKey));
  await session.disconnectTransport();
});
