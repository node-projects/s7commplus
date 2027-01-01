import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusSecurityMode, ItemAddress } from '../dist/index.js';
import { Reader, Writer } from '../dist/binary.js';
import { Ids, Datatype as D, Functioncode as F } from '../dist/constants.js';
import { frames, FrameDecoder, encodeObject } from '../dist/protocol.js';
import { value, encodeValue, decodeValue } from '../dist/values.js';
import { LegacyAuthenticationScheme } from '../dist/internal/legacy-authentication-scheme.js';
import { S7Consts } from '../dist/net/errors.js';
const vector = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).find(v => v.kind === 'legacyPlcSimScheme');

for (const scenario of ['legacy', 'onDemand', 'auto', 'roleRetry', 'keyRetry', 'cachedKey', 'abortRetry', 'refreshFailure', 'password', 'malformedAuth']) test(`native legacy client connection, protected reads and refresh: ${scenario}`, { timeout: 10000 }, async t => {
  let generatedKey, currentKey, renewals = 0, emptyDt = 0, integrity = 0xffffffff, writeIntegrity = 0, failure, authAttempts = 0;
  const controller = new AbortController(), generatedPublicKeys = [], generatedSessionKeys = [];
  const original = LegacyAuthenticationScheme.authenticate;
  LegacyAuthenticationScheme.authenticate = function (...args) { original.apply(this, args); generatedKey = Buffer.from(args[1]); generatedSessionKeys.push(args[1]); generatedPublicKeys.push(Buffer.from(args[3]).toString('hex')); };
  t.after(() => { LegacyAuthenticationScheme.authenticate = original; });
  const sockets = new Set();
  const server = createServer(socket => {
    sockets.add(socket); socket.on('close', () => sockets.delete(socket)); socket.on('error', () => {});
    let buffer = Buffer.alloc(0), cotp = false;
    const decoder = new FrameDecoder();
    const send = (version, fn, seq, body, code = 0n) => {
      const flags = fn === F.CreateObject ? 0x36 : 0x34;
      const payload = new Writer().u8(0x32).u16(0).u16(fn).u16(0).u16(seq).u8(flags).vlq(code, 64).bytes(body).build();
      for (const frame of frames(payload, version, 987, currentKey)) socket.write(new Writer().u8(3).u8(0).u16(7 + frame.length).u8(2).u8(0xf0).u8(0x80).bytes(frame).build());
    };
    socket.on('data', bytes => { try {
      buffer = Buffer.concat([buffer, bytes]);
      while (buffer.length >= 4 && buffer.length >= buffer.readUInt16BE(2)) {
        const packet = buffer.subarray(0, buffer.readUInt16BE(2)); buffer = buffer.subarray(packet.length);
        if (!cotp) { cotp = true; socket.write(Buffer.from([3, 0, 0, 14, 9, 0xd0, 0, 1, 0, 0, 0, 0xc0, 1, 10])); continue; }
        if (packet.length === 7) { emptyDt++; continue; }
        for (const pdu of decoder.push(packet.subarray(7))) {
          const reader = new Reader(pdu), version = reader.u8(); assert.equal(reader.u8(), 0x31);
          reader.u16(); const fn = reader.u16(); reader.u16(); const seq = reader.u16(); reader.u32(); reader.u8();
          if (fn === F.InitSsl && scenario === 'auto') { socket.destroy(); continue; }
          if (fn === F.CreateObject) {
            currentKey = undefined; integrity = 0xffffffff; writeIntegrity = 0;
            assert.equal(version, 1);
            const sessionVersion = value(D.Struct, { typeId: Ids.LID_SessionVersionStruct, elements: new Map([[Ids.LID_SessionVersionSystemPAOMString, value(D.WString, '1;6ES7 510-1DJ01-0AB0;V2.9')]]) });
            const body = new Writer().u8(2).vlq(0x7000103d).vlq(0x7000103e);
            encodeObject({ relationId: 0x7000103d, classId: Ids.ClassServerSession, objects: [], attributes: new Map([
              [Ids.ObjectVariableTypeName, value(D.WString, ['keyRetry', 'cachedKey', 'abortRetry'].includes(scenario) ? '03' : '03:custom')],
              [Ids.ServerSessionChallenge, value(D.USInt, Array.from({ length: 20 }, (_, i) => i * 7), 0x10)],
              [Ids.ServerSessionVersion, sessionVersion],
            ]) }, body);
            send(version, fn, seq, body.u32(0).build());
          } else if (fn === F.SetMultiVariables) {
            assert.equal(version, 2); assert.equal(seq, 2); assert.ok(generatedKey);
            authAttempts++;
            if (scenario === 'malformedAuth') { send(version, fn, seq, Buffer.alloc(0)); continue; }
            if ((['roleRetry', 'keyRetry', 'cachedKey', 'abortRetry'].includes(scenario) && authAttempts === 1) || (scenario === 'cachedKey' && authAttempts === 3)) {
              send(version, fn, seq, new Writer().u8(0).vlq(0).build(), 1n);
              if (scenario === 'abortRetry') setTimeout(() => controller.abort(), 20);
              continue;
            }
            send(version, fn, seq, new Writer().u8(0).vlq(0).build()); currentKey = generatedKey; decoder.setLegacySessionKey(currentKey);
          } else {
            assert.equal(version, 3);
            const write = [F.SetVariable, F.DeleteObject].includes(fn);
            if (write) writeIntegrity = (writeIntegrity + 1) >>> 0;
            else integrity = (integrity + 1) >>> 0;
            const currentIntegrity = write ? writeIntegrity : integrity;
            if (fn === F.GetMultiVariables) {
              const body = new Writer().vlq(1); encodeValue(value(D.DInt, 1234), body);
              send(version, fn, seq, body.u8(0).u8(0).vlq((seq + integrity) >>> 0).build());
            } else if (fn === F.GetVarSubStreamed) {
              reader.u32(); reader.u8(); reader.u8(); reader.u8(); const attribute = reader.count();
              const body = new Writer().u8(0); encodeValue(attribute === Ids.EffectiveProtectionLevel ? value(D.UDInt, 2)
                : value(D.USInt, Array.from({ length: 20 }, (_, i) => i * 7), 0x10), body);
              send(version, fn, seq, body.vlq((seq + integrity) >>> 0).build());
            } else if (fn === F.SetVariable) {
              reader.u32(); reader.count(); const attribute = reader.count();
              if (attribute === Ids.ServerSessionResponse) {
                const response = decodeValue(reader);
                assert.deepEqual(response.value, [...createHash('sha1').update('päss🔑').digest()].map((b, i) => b ^ (i * 7)));
                send(version, fn, seq, new Writer().vlq((seq + currentIntegrity) >>> 0).build()); continue;
              }
              assert.equal(attribute, Ids.SessionKey);
              if (scenario === 'refreshFailure') { send(version, fn, seq, new Writer().vlq((seq + currentIntegrity) >>> 0).build(), 1n); renewals++; continue; }
              send(version, fn, seq, new Writer().vlq((seq + currentIntegrity) >>> 0).build());
              currentKey = generatedKey; decoder.setLegacySessionKey(currentKey); renewals++;
            } else if (fn === F.DeleteObject) {
              send(version, fn, seq, new Writer().u32(0x7000103d).vlq((seq + currentIntegrity) >>> 0).build());
            } else assert.fail(`Unexpected function ${fn}`);
          }
        }
      }
    } catch (error) { failure = error; socket.destroy(); } });
  });
  t.after(() => { for (const socket of sockets) socket.destroy(); server.close(); });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const options = new S7CommPlusClientOptions(); options.address = '127.0.0.1'; options.port = server.address().port;
  options.securityMode = scenario === 'auto' ? S7CommPlusSecurityMode.Auto : S7CommPlusSecurityMode.LegacyChallenge; options.legacyPublicKeyResolver = () => Buffer.from(vector.publicKey, 'hex');
  if (['keyRetry', 'cachedKey', 'abortRetry'].includes(scenario)) options.legacyPublicKeyResolver = null;
  if (scenario === 'password') { options.password = 'päss🔑'; options.username = 'ignored on old firmware'; }
  if (scenario === 'onDemand') options.autoReconnect = false;
  options.legacySessionKeyRefreshInterval = 30; if (scenario === 'cachedKey') options.legacySessionKeyRefreshEnabled = false;
  const client = new S7CommPlusClient(options); t.after(() => client.dispose());
  if (scenario === 'malformedAuth') {
    await assert.rejects(client.connect(), error => error.errorCode === S7Consts.errCliFunctionRefused && error.cause?.name === 'InvalidDataException');
    assert.equal(authAttempts, 1); assert.equal(client.isConnected, false); assert.equal(failure, undefined);
    assert.ok(generatedSessionKeys.every(key => key.every(byte => byte === 0)));
    assert.equal(client.protocolSession.legacyAuthentication, undefined); assert.equal(client.protocolSession.isoTransport, undefined); return;
  }
  if (scenario === 'roleRetry') {
    await assert.rejects(client.connect(), error => error.errorCode === S7Consts.errS7CommPlusLegacyAuthentication);
    assert.equal(authAttempts, 1); assert.equal(client.isConnected, false); return;
  }
  if (scenario === 'onDemand') assert.equal((await client.read([new ItemAddress(0x8a0e0001, 1, [])]))[0].value.getValue(), 1234);
  if (scenario === 'abortRetry') {
    await assert.rejects(client.connect(controller.signal), error => error.name === 'S7CommPlusConnectionException'
      && error.errorCode === S7Consts.errCliFunctionRefused && error.cause === controller.signal.reason);
    assert.equal(client.isConnected, false); assert.equal(authAttempts, 1);
    await new Promise(resolve => setTimeout(resolve, 300)); assert.equal(authAttempts, 1); return;
  }
  await client.connect(); assert.equal(client.negotiatedSecurityMode, S7CommPlusSecurityMode.LegacyChallenge);
  assert.equal(client.protocolSession.legacyDigestActive, true); assert.ok(client.protocolSession.legacyAuthentication);
  const address = new ItemAddress(0x8a0e0001, 1, []);
  assert.equal((await client.read([address]))[0].value.getValue(), 1234);
  const installedKey = client.protocolSession.legacyAuthentication.sessionKey;
  if (scenario === 'cachedKey') {
    await client.disconnect(); await client.connect();
    assert.equal(authAttempts, 4);
    assert.equal(generatedPublicKeys[2], generatedPublicKeys[1]);
    assert.equal(generatedPublicKeys[3], generatedPublicKeys[0]);
    assert.notEqual(generatedPublicKeys[0], generatedPublicKeys[1]);
    assert.equal((await client.read([address]))[0].value.getValue(), 1234);
    await client.disconnect(); assert.equal(failure, undefined); return;
  }
  const deadline = Date.now() + 3000;
  // The simulator counts a sent reply before the client processes it and retires the old key.
  while ((!renewals || installedKey.some(byte => byte !== 0)) && Date.now() < deadline)
    await new Promise(resolve => setTimeout(resolve, 20));
  assert.ok(renewals > 0); assert.equal(failure, undefined);
  assert.deepEqual(installedKey, Buffer.alloc(24));
  if (scenario === 'refreshFailure') {
    while (client.isConnected && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(client.isConnected, false); return;
  }
  assert.equal((await client.read([address]))[0].value.getValue(), 1234);
  const finalKey = client.protocolSession.legacyAuthentication.sessionKey;
  await client.disconnect(); const stopped = renewals;
  assert.deepEqual(finalKey, Buffer.alloc(24)); assert.equal(client.protocolSession.legacyAuthentication, undefined);
  assert.equal(client.protocolSession.legacyDigestActive, false);
  await new Promise(resolve => setTimeout(resolve, 70)); assert.equal(renewals, stopped); assert.equal(emptyDt, ['roleRetry', 'keyRetry'].includes(scenario) ? 2 : 1);
  assert.equal(authAttempts, ['roleRetry', 'keyRetry'].includes(scenario) ? 2 : 1);
});
