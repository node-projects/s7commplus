import { mockConnectedSession } from './helpers/connected-client.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { TLSSocket, createSecureContext } from 'node:tls';
import { Duplex } from 'node:stream';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import { PlcTagDInt, S7CommPlusSubscriptionOptions, S7CommPlusSubscriptionState } from '../dist/index.js';
import { S7CommPlusConnectionState as ConnectionState, S7CommPlusConnectionStateChangedEventArgs, S7CommPlusCommunicationErrorEventArgs, S7CommPlusTimeoutException } from '../dist/index.js';
import { createHash, createDecipheriv } from 'node:crypto';
import { S7CommPlusClient, Reader, Writer, ItemAddress, Datatype as D, Ids, value, encodeValue, decodeValue, ValueDInt, ValueBlobArray } from '../dist/index.js';
import { FrameDecoder, frames, encodeObject } from '../dist/protocol.js';
import { Functioncode as F } from '../dist/constants.js';
import { S7CommPlusProtocolSymbols } from '../dist/internal/protocol-symbols.js';
import { VarInfo, S7CommPlusArrayDimension, Softdatatype, S7CommPlusTisTraceRequest } from '../dist/index.js';
import { S7CommPlusTisWatchRequest, S7CommPlusTisWatchPointModel, S7CommPlusTisValueModel } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';

const key = readFileSync(new URL('./fixtures/server-key.pem', import.meta.url));
const cert = readFileSync(new URL('./fixtures/server-cert.pem', import.meta.url));

async function fakePlc(t, behavior = {}) {
  const credits = [];
  const deletions = [];
  const sockets = new Set();
  let peerResponse;
  let peerPdu;
  let reads = 0, writes = 0, requestCount = 0;
  let traceCreates = 0;
  const server = createServer(socket => {
    sockets.add(socket); socket.on('error', () => {}); socket.on('close', () => sockets.delete(socket));
    let buffer = Buffer.alloc(0), cotp = false, tls, tunnel, omsKey, readIntegrity = 0, writeIntegrity = 0;
    const decoder = new FrameDecoder();
    const tlsFrames = [];
    let writingTls = false;
    function sendTls(frame) {
      tlsFrames.push(frame);
      if (writingTls) return;
      function flush() {
        const next = tlsFrames.shift();
        if (!next || tls.destroyed) { writingTls = false; return; }
        writingTls = true;
        // Like the driver, finish each SSL write before submitting the next
        // frame. TLSSocket.writev otherwise merges queued frames into a record.
        tls.write(next, flush);
      }
      flush();
    }
    function sendIso(bytes) {
      const payloadLimit = Math.min(1024, 2 ** (behavior.tpduExponent ?? 10)) - 7;
      for (let offset = 0; offset < bytes.length; offset += payloadLimit) {
        const part = bytes.subarray(offset, offset + payloadLimit);
        const eot = offset + part.length === bytes.length ? 0x80 : 0;
        socket.write(new Writer().u8(3).u8(0).u16(part.length + 7).u8(2).u8(0xf0).u8(eot).bytes(part).build());
      }
    }
    function sendPdu(version, pdu) {
      for (const frame of frames(pdu, version, 19)) {
        if (tls) sendTls(frame); else sendIso(frame);
      }
    }
    peerPdu = sendPdu;
    function response(version, fn, seq, body, code = 0n) {
      // Each simulated CreateObject reply includes the optional object (flag bit 1).
      const flags = fn === F.CreateObject ? 0x36 : 0x34;
      sendPdu(version, new Writer().u8(0x32).u16(0).u16(fn).u16(0).u16(seq).u8(flags).vlq(code, 64).bytes(body).build());
    }
    peerResponse = response;
    function handle(pdu) {
      requestCount++;
      const r = new Reader(pdu), version = r.u8(); assert.equal(r.u8(), 0x31);
      r.u16(); const fn = r.u16(); r.u16(); const seq = r.u16(); const session = r.u32(); const transportFlags = r.u8();
      if (fn === F.InitSsl) {
        assert.equal(session, Ids.ObjectNullServerSession);
        response(version, fn, seq, Buffer.alloc(0));
        tunnel = new Duplex({ read() {}, write(chunk, _enc, done) { sendIso(chunk); done(); } });
        tls = new TLSSocket(tunnel, { isServer: true, secureContext: createSecureContext({ key, cert, minVersion: 'TLSv1.3' }) });
        tls.on('error', () => {}); tls.on('data', receive); socket.on('close', () => { tls.destroy(); tunnel.destroy(); });
      } else if (fn === F.CreateObject) {
        if (behavior.trace && version === 2) {
          writeIntegrity++; traceCreates++;
          const body = new Writer().u8(traceCreates === 1 ? 1 : 2).vlq(traceCreates === 1 ? 100 : 200);
          if (traceCreates !== 1) body.vlq(201);
          encodeObject({ relationId: traceCreates === 1 ? 100 : 200, classId: Ids.ClassSubscription, objects: [], attributes: new Map() }, body);
          response(version, fn, seq, body.u32(0).build());
          if (traceCreates === 2) setTimeout(() => {
            if (tls.destroyed) return;
            const notification = new Writer().u8(0x33).u32(200).u16(0).u16(0).u16(0).u8(1).vlq(128).u8(1);
            notification.u8(0x9b).vlq(9); encodeValue(value(D.Blob, { rootId: 0, data: Buffer.from([11, 12]) }), notification);
            notification.u8(0x9b).vlq(10); encodeValue(value(D.USInt, 1), notification);
            notification.u8(0x9b).vlq(11); encodeValue(value(D.Bool, true), notification); notification.u8(0).u8(0);
            for (const frame of frames(notification.build(), version, 19)) sendTls(frame);
          }, 10);
          return;
        }
        if ((behavior.tagSubscription || behavior.alarmSubscription) && version === 2) {
          writeIntegrity++;
          const body = new Writer().u8(1).vlq(42);
          encodeObject({ relationId: 42, classId: Ids.ClassSubscription, objects: [], attributes: new Map() }, body);
          response(version, fn, seq, body.u32(0).build());
          setTimeout(() => {
            if (tls.destroyed) return;
            const notification = new Writer().u8(0x33).u32(42).u16(0).u16(0).u16(0).u8(behavior.renewCredits ? 254 : 1).vlq(128).u8(1);
            if (behavior.alarmSubscription) notification.u8(0).u32(0x7fffc001).u16(0).u8(0x81);
            else { notification.u8(0x9b).vlq(1); encodeValue(value(D.DInt, 456), notification); notification.u8(0).u8(0); }
            for (const frame of frames(notification.build(), version, 19)) sendTls(frame);
          }, 10);
          return;
        }
        const body = new Writer().u8(2).vlq(0x12345678).vlq(0x12345679);
        encodeObject({ relationId: 0x12345678, classId: Ids.ClassServerSession, objects: [], attributes: new Map([
          [Ids.ServerSessionVersion, value(D.Struct, { typeId: 314, elements: new Map([[319, value(D.WString, `1;6ES7 510-1DJ01-0AB0;V${behavior.modernAuth ? '3.1' : '2.9'}`)]]) })]
        ]) }, body);
        body.u32(0);
        response(version, fn, seq, body.build());
      } else if (fn === F.SetMultiVariables && r.buffer.readUInt32BE(r.offset) !== 0) {
        response(version, fn, seq, new Writer().u8(0).vlq(seq).build());
      } else if (fn === F.GetMultiVariables) {
        reads++; readIntegrity++;
        r.u32(); const count = r.count(); r.count();
        if (reads > 1) behavior.onRead?.(count);
        if (reads > 1 && behavior.responsePeekNoise) {
          sendPdu(version, Buffer.from([0x77]));
          sendPdu(version, Buffer.from([0x32, 0, 0]));
        }
        if (reads > 1 && behavior.notification) {
          const notification = new Writer().u8(0x33).u32(42).u16(0).u16(0).u16(0).u8(1).vlq(128).u8(1)
            .u8(0x9b).vlq(7);
          encodeValue(value(D.DInt, 123), notification);
          notification.u8(0).u8(0);
          for (const frame of frames(notification.build(), version, 19)) sendTls(frame);
        }
        if (reads > 1 && behavior.systemEvent) {
          const event = new Writer().u32(0).u32(128).u32(0).u32(0);
          if (behavior.systemEvent !== 'keepAlive') {
            event.u32(D.Struct).u32(42).u32(Ids.ReturnValue).u32(D.LInt)
              .u64(behavior.systemEvent === 'fatal' ? 0xffffffffffffffffn : 0n).u32(0);
          }
          for (const frame of frames(event.build(), 0xfe)) sendTls(frame);
          if (behavior.systemEvent === 'fatal') return;
        }
        if (behavior.hangRead && reads > 1) return;
        if (behavior.closeRead && reads > 1) { socket.destroy(); return; }
        if (behavior.closeFirstRead && reads === 2) { socket.destroy(); return; }
        if (behavior.unrelatedResponses && reads > 1) {
          response(version, fn, (seq + 1) & 0xffff, Buffer.alloc(0));
          response(version, F.GetVariable, seq, Buffer.alloc(0));
          if (behavior.dropMatchingResponse) return;
        }
        const body = new Writer();
        for (let i = 0; i < count; i++) {
          if (reads > 1 && behavior.readItemErrors?.has(i + 1)) continue;
          body.vlq(reads > 1 && behavior.badReadIndex ? count + 1 : i + 1);
          if (reads > 1 && behavior.readValue) behavior.readValue(body);
          else encodeValue(value(D.DInt, reads === 1 ? behavior.systemLimit ?? 2 : 42 + i), body);
        }
        body.u8(0);
        if (reads > 1) for (const [id, error] of behavior.readItemErrors ?? []) body.vlq(id).vlq(error, 64);
        body.u8(0).vlq(seq + readIntegrity + (behavior.badIntegrity && reads > 1 ? 1 : 0));
        const readDelay = reads > 1 ? behavior.readDelays?.shift() ?? 0 : 0;
        const replyVersion = reads > 1 ? behavior.readResponseVersion ?? version : version;
        if (readDelay) setTimeout(() => response(replyVersion, fn, seq, body.build()), readDelay);
        else response(replyVersion, fn, seq, body.build(), reads > 1 ? behavior.readReturnValue ?? 0n : 0n);
      } else if (fn === F.SetMultiVariables) {
        writes++; writeIntegrity++;
        if (behavior.closeWrite) { socket.destroy(); return; }
        if (behavior.onWrite) {
          r.u32(); const count = r.count(), fields = r.count();
          for (let i = 0; i < fields; i++) r.count();
          const values = [];
          for (let i = 0; i < count; i++) { assert.equal(r.count(), i + 1); values.push(decodeValue(r)); }
          behavior.onWrite(values);
        }
        const body = new Writer();
        for (const [id, error] of behavior.writeItemErrors ?? []) body.vlq(id).vlq(error, 64);
        response(version, fn, seq, body.u8(0).vlq(seq + writeIntegrity).build(), behavior.writeReturnValue ?? 0n);
      } else if (fn === F.Explore) {
        readIntegrity++;
        const objectId = r.u32();
        if (behavior.symbolicReplies) {
          const source = behavior.symbolicReplies(objectId, r.buffer[r.offset + 4] === 1);
          assert.ok(source, `Missing Source reply for ${objectId.toString(16)}`);
          const captured = new Reader(source); captured.offset = 11; captured.vlq(64); captured.u32(); captured.count();
          const body = new Writer().u32(objectId).vlq(seq + readIntegrity).bytes(captured.buffer.subarray(captured.offset));
          response(version, fn, seq, body.build()); return;
        }
        if (behavior.browse) {
          const program = objectId === Ids.NativeObjects_thePLCProgram_Rid;
          assert.equal(r.count(), 0); assert.equal(r.u8(), 1); assert.equal(r.u8(), 1);
          assert.equal(r.u8(), 0); assert.equal(r.u8(), 0);
          assert.equal(r.count(), program ? 3 : 0);
          if (program) for (const id of [Ids.ObjectVariableTypeName, Ids.Block_BlockNumber, Ids.ASObjectES_Comment]) assert.equal(r.count(), id);
          assert.equal(r.count(), readIntegrity);
          const body = new Writer().u32(objectId).vlq(seq + readIntegrity);
          encodeObject({ relationId: objectId, classId: program ? Ids.PLCProgram_Class_Rid : Ids.ClassOMSTypeInfoContainer,
            attributes: new Map(), objects: program ? [{ relationId: 0x8a0e0001, classId: Ids.DB_Class_Rid,
              attributes: new Map([[Ids.ObjectVariableTypeName, value(D.WString, 'InstanceDB')]]), objects: [] }] : [] }, body);
          response(version, fn, seq, body.build()); return;
        }
        if (behavior.alarmSubscription && objectId === Ids.NativeObjects_thePLCProgram_Rid) {
          // Alarm subscriptions discover class definitions before creating the subscription.
          assert.equal(r.count(), 0); assert.equal(r.u8(), 1); assert.equal(r.u8(), 1);
          assert.equal(r.u8(), 0); assert.equal(r.u8(), 0);
          assert.equal(r.count(), 1); assert.equal(r.count(), Ids.Block_AlarmDescription);
          assert.equal(r.count(), readIntegrity);
          response(version, fn, seq, new Writer().u32(objectId).vlq(seq + readIntegrity).build());
          return;
        }
        if (behavior.cultureInfo) {
          assert.equal(r.count(), 0); assert.equal(r.u8(), 0); assert.equal(r.u8(), 1);
          const culture = objectId === Ids.NativeObjects_theTextContainer_Rid;
          assert.equal(r.u8(), culture ? 1 : 0); assert.equal(r.u8(), 0);
          assert.equal(r.count(), culture ? 1 : 0); if (culture) assert.equal(r.count(), Ids.TextContainer_LCIDs_Aid);
          assert.equal(r.count(), readIntegrity);
          const body = new Writer().u32(objectId).vlq(seq + readIntegrity);
          if (culture) encodeObject({ relationId: objectId, classId: Ids.TextContainer_Class_Rid, objects: [],
            attributes: new Map([[Ids.TextContainer_LCIDs_Aid, value(D.UInt, [1031, 1033, 1031, 1036, 1040], 0x20)]]) }, body);
          response(version, fn, seq, body.build()); return;
        }
        if (behavior.activeAlarms) {
          assert.equal(objectId, Ids.AlarmSubSystem); assert.equal(r.count(), Ids.AlarmSubSystem_Update_DAI);
          assert.equal(r.u8(), 1); assert.equal(r.u8(), 1); assert.equal(r.u8(), 0); assert.equal(r.u8(), 0);
          const count = r.count(); assert.equal(count, 10); for (let i = 0; i < count; i++) r.count();
          assert.equal(r.count(), readIntegrity);
          response(version, fn, seq, new Writer().u32(objectId).vlq(seq + readIntegrity).build());
          return;
        }
        assert.equal(r.count(), 0);
        assert.equal(r.u8(), 1);
        assert.equal(r.u8(), 1);
        assert.equal(r.u8(), 0);
        assert.equal(r.u8(), 0);
        assert.equal(r.count(), 1);
        assert.equal(r.count(), 123);
        assert.equal(r.count(), readIntegrity);
        const body = new Writer().u32(objectId).vlq(seq + readIntegrity);
        encodeObject({ relationId: objectId, classId: 42, attributes: new Map([[123, value(D.WString, 'Metadata測試')]]), objects: [] }, body);
        response(version, fn, seq, body.build());
      } else if (fn === F.GetVarSubStreamed) {
        readIntegrity++;
        r.u32(); r.u8(); r.u8(); r.u8(); const attribute = r.count();
        if (attribute === Ids.EffectiveProtectionLevel || attribute === Ids.ServerSessionRequest) behavior.onAuthenticationRead?.(attribute);
        const body = new Writer().u8(0);
        const metadata = behavior.cpuMetadata && attribute !== Ids.EffectiveProtectionLevel && attribute !== Ids.ServerSessionRequest;
        encodeValue(metadata ? value(D.UDInt, attribute === Ids.CPUCommon_OperatingState ? 8 : attribute === Ids.CPUCommon_StateSwitch2 ? 2 : 1500)
          : attribute === Ids.EffectiveProtectionLevel ? value(D.UDInt, behavior.accessLevel ?? 2) : value(D.USInt, behavior.authChallenge ?? Array(20).fill(42), 0x10), body);
        response(version, fn, seq, body.vlq(seq + readIntegrity + (behavior.badAuthIntegrity ? 1 : 0)).build());
      } else if (fn === F.SetVariable) {
        writeIntegrity++; const setObjectId = r.u32(); r.count(); const attribute = r.count(), received = decodeValue(r);
        if (behavior.trace && [Ids.TisSubscriptionRef_IncrementNotificationCredit, Ids.SubscriptionDisabled, Ids.AbstractTisJob_TisJobEnabledConf].includes(attribute)) {
          if (behavior.watch) { assert.equal(transportFlags, 0x74); return; }
          assert.equal(transportFlags, 0x34); response(version, fn, seq, new Writer().vlq(0).vlq(seq + writeIntegrity).build()); return;
        }
        if (behavior.cpuControl && attribute === Ids.CPUexecUnit_operatingStateReq) {
          assert.equal(setObjectId, Ids.NativeObjects_theCPUexecUnit_Rid);
          assert.notEqual(transportFlags, 0x74); assert.equal(received.type, D.DInt);
          behavior.cpuControl.push(received.value);
          response(version, fn, seq, new Writer().vlq(0).vlq(seq + writeIntegrity).build()); return;
        }
        if (behavior.renewCredits && attribute === Ids.SubscriptionCreditLimit) {
          assert.equal(transportFlags, 0x74); assert.equal(received.type, D.Int);
          // Skip the fixed request qualifier and reserved byte before integrity.
          r.offset = r.buffer.length - 5;
          assert.equal(r.count(), writeIntegrity); credits.push(received.value);
          if (credits.length === 1) {
            const notification = new Writer().u8(0x33).u32(42).u16(0).u16(0).u16(0).u8(1).vlq(129).u8(1);
            if (behavior.alarmSubscription) notification.u8(0).u32(0x7fffc001).u16(0).u8(0x81);
            else { notification.u8(0x9b).vlq(1); encodeValue(value(D.DInt, 789), notification); notification.u8(0).u8(0); }
            for (const frame of frames(notification.build(), version, 19)) sendTls(frame);
          }
          return; // 0x74 is a one-way credit update; no response may consume the pending read.
        }
        if (behavior.modernAuth) {
          assert.equal(attribute, Ids.Legitimate);
          const key = createHash('sha256').update(omsKey ?? tls.exportKeyingMaterial(32, 'EXPERIMENTAL_OMS', Buffer.alloc(0))).digest(); omsKey = key;
          const cipher = createDecipheriv('aes-256-cbc', key, Buffer.alloc(16, 42));
          const plain = Buffer.concat([cipher.update(received.value.data), cipher.final()]);
          const payload = decodeValue(new Reader(plain)).value.elements;
          const user = behavior.clientOptions.username ?? '';
          assert.equal(payload.get(Ids.LID_LegitimationPayloadType).value, user ? 2 : 1);
          assert.equal(payload.get(Ids.LID_LegitimationPayloadUsername).value.data.toString(), user);
          assert.deepEqual(payload.get(Ids.LID_LegitimationPayloadPassword).value.data, user ? Buffer.from('password') : createHash('sha1').update('password').digest());
        } else {
          assert.equal(attribute, Ids.ServerSessionResponse);
          assert.deepEqual(received.value, [...createHash('sha1').update('password').digest()].map(b => b ^ 42));
        }
        behavior.onLogin?.(attribute);
        response(version, fn, seq, new Writer().vlq(seq + writeIntegrity + (behavior.badAuthIntegrity ? 1 : 0)).build(), behavior.authCode ?? 0n);
      } else if (fn === F.GetVariable && behavior.capabilities) {
        readIntegrity++; assert.equal(r.u32(), 50);
        const body = new Writer(); encodeValue(value(D.Blob, { rootId: 0, data: Buffer.from([1, 2, 3]) }), body);
        body.vlq(seq + readIntegrity); response(version, fn, seq, body.build());
      } else if (fn === F.GetVariable && behavior.trace) {
        readIntegrity++; assert.equal(r.u32(), 100);
        const body = new Writer(); encodeValue(value(D.Blob, { rootId: 0, data: Buffer.from([21]) }), body);
        body.vlq(seq + readIntegrity); response(version, fn, seq, body.build());
      } else if (fn === F.DeleteObject) {
        writeIntegrity++;
        const target = r.u32();
        deletions.push(target);
        if (!behavior.hangDisconnect) {
          const body = new Writer().u32(target);
          if (target !== session) body.vlq(seq + writeIntegrity);
          if (behavior.disconnectError) {
            encodeObject({ relationId: 42, classId: 43, objects: [], attributes: new Map([[128, value(D.WString, 'session closed')]]) }, body);
            body.u8(0);
          }
          response(version, fn, seq, body.build(), behavior.disconnectError ? 0x4000000000000080n : 0n);
        }
      } else throw new Error(`Unexpected fake PLC function ${fn}`);
    }
    function receive(data) { for (const pdu of decoder.push(data)) handle(pdu); }
    socket.on('data', chunk => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 4 && buffer.length >= buffer.readUInt16BE(2)) {
        const size = buffer.readUInt16BE(2), packet = buffer.subarray(0, size); buffer = buffer.subarray(size);
        if (!cotp) {
          cotp = true;
          if (behavior.hangConnect) continue;
          const confirm = Buffer.from('0300000e09d00001000100c0010a', 'hex'); confirm[13] = behavior.tpduExponent ?? 10;
          socket.write(confirm);
        } else if (tunnel) tunnel.push(packet.subarray(7));
        else receive(packet.subarray(7));
      }
    });
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(async () => { for (const socket of sockets) socket.destroy(); await new Promise(resolve => server.close(resolve)); });
  const client = new S7CommPlusClient({ address: '127.0.0.1', port: server.address().port, tls: { ca: cert, servername: 'localhost' }, requestTimeout: 300, connectTimeout: 1000, disconnectTimeout: 100, ...behavior.clientOptions });
  t.after(() => client.dispose().catch(() => {}));
  return { client, sendResponse: (...args) => peerResponse(...args), sendPdu: (...args) => peerPdu(...args), stats: () => ({ reads, writes, requestCount, credits: [...credits], deletions: [...deletions] }) };
}

test('raw WaitForPdu receives fresh and queued TLS replies in FIFO order', async t => {
  const { client, sendResponse } = await fakePlc(t); await client.connectAsync();
  const session = client.protocolSession;
  const waiting = session.waitForPdu(1000);
  sendResponse(2, F.GetVariable, 400, Buffer.from([11])); sendResponse(2, F.GetVariable, 401, Buffer.from([12]));
  await waiting; assert.equal(session.lastError, 0);
  const first = new Reader(session.receivedPdu.buffer); first.offset = 8;
  assert.equal(first.u16(), 400); assert.equal(first.u8(), 0x34); assert.equal(first.vlq(64), 0n); assert.equal(first.u8(), 11);
  await session.waitForPdu(1000); assert.equal(session.lastError, 0);
  const second = new Reader(session.receivedPdu.buffer); second.offset = 8;
  assert.equal(second.u16(), 401); assert.equal(second.u8(), 0x34); assert.equal(second.vlq(64), 0n); assert.equal(second.u8(), 12);
  await session.waitForPdu(1); assert.notEqual(session.lastError, 0); assert.equal(session.receivedPdu.buffer.length, 0);
  assert.equal(client.isConnected, true); await client.disconnectAsync();
});
test('raw waits release on TLS disconnect and the receive channel opens cleanly after reconnect', async t => {
  const { client, sendResponse } = await fakePlc(t); await client.connectAsync();
  const session = client.protocolSession, waiting = session.waitForPdu(60000);
  await client.disconnectAsync(); await waiting;
  assert.notEqual(session.lastError, 0); assert.equal(session.receivedPdu.buffer.length, 0);
  await client.connectAsync();
  const next = session.waitForPdu(1000); sendResponse(2, F.GetVariable, 500, Buffer.from([99]));
  await next; assert.equal(session.lastError, 0); assert.equal(session.receivedPdu.buffer.at(-1), 99);
  assert.equal((await client.readAsync([ItemAddress.datablock(1, 2)])).items[0].isSuccess, true);
  await client.disconnectAsync();
});
test('expected TLS response dispatch discards other functions and sequence numbers', async t => {
  const { client } = await fakePlc(t, { unrelatedResponses: true }); await client.connectAsync();
  const reply = await client.readAsync([ItemAddress.datablock(1, 2)]);
  assert.equal(reply.items[0].value.value, 42); assert.equal(client.isConnected, true);
  await client.disconnectAsync();
});
test('unrelated TLS responses cannot extend the expected response deadline', async t => {
  const { client } = await fakePlc(t, { unrelatedResponses: true, dropMatchingResponse: true, clientOptions: { requestTimeout: 40 } });
  await client.connectAsync();
  await assert.rejects(client.readAsync([ItemAddress.datablock(1, 2)]), error => error instanceof S7CommPlusTimeoutException);
  assert.equal(client.isConnected, false);
});
test('expected TLS exchanges drain previously queued unrelated replies', async t => {
  const { client, sendResponse } = await fakePlc(t); await client.connectAsync();
  const arrived = once(client.transport, 'pdu'); sendResponse(2, F.GetVariable, 600, Buffer.alloc(0)); await arrived;
  const reply = await client.readAsync([ItemAddress.datablock(1, 2)]); assert.equal(reply.items[0].value.value, 42);
  await client.protocolSession.waitForPdu(1);
  assert.notEqual(client.protocolSession.lastError, 0); assert.equal(client.protocolSession.receivedPdu.buffer.length, 0);
  await client.disconnectAsync();
});
test('short and unknown response headers are ignored before the matching TLS reply', async t => {
  const { client } = await fakePlc(t, { responsePeekNoise: true }); await client.connectAsync();
  const result = await client.readAsync([ItemAddress.datablock(1, 2)]);
  assert.equal(result.items[0].value.value, 42); assert.equal(client.isConnected, true);
  await client.disconnectAsync();
});

test('actual native response dispatcher matches C# unrelated-response vectors', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'expectedResponseDispatch');
  assert.equal(cases.length, 4);
  for (const vector of cases) {
    const client = new S7CommPlusClient({ address: 'unused' }); mockConnectedSession(client);
    let matched = null;
    client.protocolSession.pendingResponses.set(vector.sequence, { functionCode: vector.function,
      resolve: reader => { matched = reader.buffer.toString('hex'); }, reject: error => { throw error; } });
    for (const hex of vector.inputs) client.protocolSession.onDataReceived(Buffer.from(hex, 'hex'));
    assert.equal(matched, vector.received); assert.equal(client.isConnected, true);
    assert.equal(vector.error === 0, matched !== null);
    client.protocolSession.pendingResponses.clear(); client.close();
  }
});
for (const readResponseVersion of [1, 3]) {
  test(`response dispatch matches C# function/sequence selection for valid version ${readResponseVersion}`, async t => {
    const { client } = await fakePlc(t, { readResponseVersion }); await client.connectAsync();
    const result = await client.readAsync([ItemAddress.datablock(1, 2)]);
    assert.equal(result.items[0].value.value, 42); assert.equal(client.isConnected, true); await client.disconnectAsync();
  });
}
test('notification dispatch matches C# direct, idle and response-queued paths over TLS', async t => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'notificationDispatch');
  assert.equal(vectors.length, 6);
  for (const vector of vectors) {
    const { client, sendPdu } = await fakePlc(t); await client.connectAsync();
    const bytes = Buffer.from(vector.pdu, 'hex'); let sent = false;
    const send = async () => {
      const arrived = once(client.transport, 'pdu'); sendPdu(bytes[0], bytes.subarray(1)); await arrived; sent = true;
    };
    if (vector.expectedResponseFirst) {
      client.protocolSession.pendingResponses.set(600, { functionCode: F.GetVariable, resolve() {}, reject() {} });
      await send(); client.protocolSession.pendingResponses.clear();
    } else if (vector.scenario === 'idleBeforeWait') await send();
    for (const expected of vector.reads) {
      const waiting = client.protocolSession.waitForNotification(expected.subscriptionId, sent ? 10 : 250);
      if (!sent) await send();
      const actual = await waiting;
      assert.equal(actual.result, expected.error, vector.scenario);
      assert.equal(actual.notification?.subscriptionObjectId ?? null, expected.primary, vector.scenario);
      assert.equal(actual.notification?.p2SubscriptionObjectId ?? null, expected.secondary, vector.scenario);
    }
    assert.equal(client.isConnected, true); await client.disconnectAsync();
  }
});

test('idle notification PDUs remain available to raw reads and emit once when drained by a request', async t => {
  const vector = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).find(vector => vector.kind === 'notificationDispatch');
  const { client, sendPdu } = await fakePlc(t); await client.connectAsync();
  const bytes = Buffer.from(vector.pdu, 'hex'); let events = 0; client.on('decodedNotification', () => events++);
  async function send() { const arrived = once(client.transport, 'pdu'); sendPdu(bytes[0], bytes.subarray(1)); await arrived; }
  await send(); await client.protocolSession.waitForPdu(10);
  assert.equal(client.protocolSession.receivedPdu.buffer.toString('hex'), vector.pdu);
  await send(); await client.readAsync([ItemAddress.datablock(1, 2)]);
  assert.equal(events, 2);
  assert.equal((await client.protocolSession.waitForNotification(0x8000002a, 10)).result, 0);
  assert.equal((await client.protocolSession.waitForNotification(0x8000002b, 10)).result, 0);
  assert.equal((await client.protocolSession.waitForNotification(0, 1)).result, S7Consts.errCliJobTimeout);
  await client.disconnectAsync();
});

test('raw receive waits match C# keepalive, nonfatal and fatal system events over TLS', async t => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8')).filter(vector => vector.kind === 'receiveSystemEvent');
  assert.equal(cases.length, 3);
  for (const vector of cases) {
    const { client, sendPdu } = await fakePlc(t); await client.connectAsync();
    const waiting = client.protocolSession.waitForPdu(100);
    const arrived = once(client.transport, 'pdu'); sendPdu(0xfe, Buffer.from(vector.payload, 'hex')); await arrived; await waiting;
    assert.equal(client.protocolSession.lastError, vector.error); assert.equal(client.isConnected, true);
    assert.equal(client.protocolSession.receivedPdu.buffer.length, 0); assert.equal(vector.received, null);
    await client.disconnectAsync();
  }
});

test('real TCP/COTP/TLS handshake, read batching, concurrent callers, and opt-in writes', async t => {
  const { client, stats } = await fakePlc(t, { clientOptions: { enableWrites: true } });
  const states = []; client.on('connectionStateChanged', event => { assert.ok(event instanceof S7CommPlusConnectionStateChangedEventArgs); states.push(event.newState); });
  await client.connect(); assert.equal(client.isConnected, true);
  const addresses = Array.from({ length: 5 }, (_, i) => ItemAddress.datablock(1, i + 2));
  const [a, b] = await Promise.all([client.read(addresses), client.read(addresses.slice(0, 1))]);
  assert.equal(a.length, 5); assert.equal(b[0].value.value, 42); assert.equal(stats().reads, 5);
  assert.ok(b[0].value instanceof ValueDInt);
  assert.equal((await client.write([{ address: addresses[0], value: value(D.DInt, -42) }]))[0].isSuccess, true);
  assert.equal(stats().writes, 1);
  await client.disconnect(); assert.equal(client.isConnected, false);
  assert.deepEqual(states, [ConnectionState.Connecting, ConnectionState.Connected, ConnectionState.Disconnecting, ConnectionState.Disconnected]);
  await client.connect(); await client.disconnect();
});

test('TLS reads span negotiated transport fragments and oversized writes remain separate requests', async t => {
  const readCounts = [], writeCounts = [];
  const { client } = await fakePlc(t, { tpduExponent: 7, systemLimit: 20, clientOptions: { enableWrites: true },
    onRead: count => readCounts.push(count), onWrite: values => writeCounts.push(values.length) });
  await client.connect(); assert.equal(client.transport.tpduSize, 128);
  const addresses = Array.from({ length: 8 }, (_, i) => new ItemAddress(`8A0E${(i + 1).toString(16).padStart(4, '0')}.1.7F.80.FFFFFFFF`));
  const read = await client.read(addresses); assert.equal(read.length, 8); assert.ok(read.every(item => item.isSuccess));
  assert.deepEqual(readCounts, [8]);
  const written = await client.write(addresses.slice(0, 3).map(address => ({ address, value: value(D.Blob, { rootId: 0, data: Buffer.alloc(600) }) })));
  assert.ok(written.every(item => item.isSuccess)); assert.deepEqual(writeCounts, [1, 1, 1]);
  await client.disconnect();
});

test('TLS batch item errors remain results for OMS partial writes', async t => {
  const { client } = await fakePlc(t, { systemLimit: 20, clientOptions: { enableWrites: true },
    readReturnValue: 1n, readItemErrors: new Map([[2, 0x1234n]]), writeReturnValue: 19n, writeItemErrors: new Map([[2, 0x5678n]]) });
  await client.connect(); const addresses = [ItemAddress.datablock(1, 1), ItemAddress.datablock(1, 2)];
  const read = await client.readAsync(addresses); assert.equal(read.items[0].value.value, 42);
  assert.equal(read.items[1].value, null); assert.equal(read.items[1].itemError, 0x1234n);
  const written = await client.write(addresses.map(address => ({ address, value: value(D.Int, 1) })));
  assert.deepEqual(written.map(item => item.itemError), [0n, 0x5678n]);
  assert.equal(client.isConnected, true); await client.disconnect();
});
test('TLS batch writes reject non-partial service failures even with an item error', async t => {
  const { client } = await fakePlc(t, { systemLimit: 20, clientOptions: { enableWrites: true },
    writeReturnValue: 1n, writeItemErrors: new Map([[2, 0x5678n]]) });
  await client.connect();
  const writes = [1, 2].map(n => ({ address: ItemAddress.datablock(1, n), value: value(D.Int, 1) }));
  await assert.rejects(client.write(writes), error => error.errorCode === S7Consts.errCliFunctionRefused);
  await client.disconnect();
});
test('typed notifications arrive without consuming the pending read response', async t => {
  const { client } = await fakePlc(t, { notification: true });
  await client.connect();
  const raw = [], decoded = [];
  client.on('notification', pdu => raw.push(pdu));
  client.on('decodedNotification', notification => decoded.push(notification));
  assert.equal((await client.read([ItemAddress.datablock(1, 2)]))[0].value.value, 42);
  assert.equal(raw.length, 1); assert.equal(decoded.length, 1);
  assert.equal(decoded[0].subscriptionObjectId, 42);
  assert.equal(decoded[0].notificationSequenceNumber, 128);
  assert.ok(decoded[0].values.get(7) instanceof ValueDInt);
  assert.equal(decoded[0].values.get(7).value, 123);
  await client.disconnect();
});

test('session deletion consumes C# error extension without treating closed session as failure', async t => {
  const { client } = await fakePlc(t, { disconnectError: true });
  await client.connect();
  await client.disconnect();
  assert.equal(client.isConnected, false);
  await client.connect();
  await client.disconnect();
});

for (const systemEvent of ['keepAlive', 'nonfatal', 'fatal']) {
  test(`TLS system event ${systemEvent} preserves C# session behavior`, async t => {
    const { client } = await fakePlc(t, { systemEvent });
    await client.connect();
    const read = client.read([ItemAddress.datablock(1, 2)]);
    if (systemEvent === 'fatal') {
      const vector = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
        .find(v => v.kind === 'receiveSystemEvent' && v.state === 'fatal');
      await assert.rejects(read, error => error.errorCode === vector.error);
      const publicCase = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
        .find(v => v.kind === 'systemEventPublic' && !v.autoReconnect);
      assert.equal(client.isConnected, publicCase.connected);
    } else {
      assert.equal((await read)[0].value.value, 42);
      assert.equal(client.isConnected, true);
      await client.disconnect();
    }
  });
}

test('public TLS reads retain C# connection state for fatal system-event errors with either reconnect option', async t => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'systemEventPublic');
  assert.equal(cases.length, 2);
  for (const v of cases) {
    const { client, stats } = await fakePlc(t, { systemEvent: 'fatal', clientOptions: { autoReconnect: v.autoReconnect } });
    await client.connect(); const before = stats().reads; let closes = 0;
    const close = client.protocolSession.closeTransport.bind(client.protocolSession);
    client.protocolSession.closeTransport = (...args) => { closes++; return close(...args); };
    await assert.rejects(client.read([ItemAddress.datablock(1, 2)]), error => error.errorCode === v.errorCode && error.isTransient === v.transient);
    assert.equal(client.isConnected, v.connected); assert.equal(client.state, ConnectionState[v.state]);
    assert.equal(stats().reads - before, 1); assert.equal(closes, v.disconnects);
  }
});

test('client decodes C# inbound typed blob arrays over the TLS connection', async t => {
  const { client } = await fakePlc(t, { readValue: writer => {
    writer.u8(0x20).u8(D.Blob).vlq(1);
    writer.vlq(2).u64(0n).u8(3).vlq(3).bytes(Buffer.from([1, 2, 255]));
  } });
  await client.connect();
  const [result] = await client.read([ItemAddress.datablock(1, 2)]);
  assert.ok(result.isSuccess);
  assert.ok(result.value instanceof ValueBlobArray);
  const blob = result.value.getValue()[0];
  assert.equal(blob.blobRootId, 2);
  assert.equal(blob.blobType, 3);
  assert.deepEqual(blob.getValue(), Buffer.from([1, 2, 255]));
  await client.disconnect();
});
test('typed write requests snapshot nested data and reject an invalid batch before sending', async t => {
  const received = [];
  const { client, stats } = await fakePlc(t, { clientOptions: { enableWrites: true }, onWrite: values => received.push(...values) });
  await client.connect();
  const address = ItemAddress.datablock(1, 2);
  assert.throws(() => client.write([
    { address, value: value(D.DInt, 42) }, { address, value: value(D.DInt, 1.5) },
  ]));
  assert.equal(stats().writes, 0);
  const bytes = Buffer.from([1, 2, 3]);
  const nested = value(D.Struct, { typeId: 42, elements: new Map([[1, value(D.Blob, { rootId: 0, data: bytes })]]) });
  const write = client.write([{ address, value: nested }]);
  bytes.fill(99);
  nested.value.elements.clear();
  await write;
  assert.equal(stats().writes, 1);
  assert.deepEqual(received[0].value.elements.get(1).value.data, Buffer.from([1, 2, 3]));
  await client.disconnect();
});
test('native client metadata services share the TLS session and serialize complete multi-request operations', async t => {
  const { client } = await fakePlc(t, { cpuMetadata: true });
  await client.connect();
  const [state, cycle, memory] = await Promise.all([client.getCpuState(), client.getCpuCycleTime(), client.getCpuMemoryUsage()]);
  assert.equal(state.result, 0); assert.equal(state.cpuState.isRun, true); assert.equal(state.cpuState.stateSwitch, 'Run');
  assert.equal(cycle.result, 0); assert.equal(cycle.cycleTime.currentMilliseconds, 1.5);
  assert.equal(memory.result, 0); assert.equal(memory.memoryUsage.areas.length, 5);
  assert.equal(memory.memoryUsage.areas[0].totalBytes, 1500n);
  await client.disconnect();
  await assert.rejects(client.getCpuState(), /not connected/);
});
test('active alarm service uses the established native TLS session', async t => {
  const { client } = await fakePlc(t, { activeAlarms: true });
  await client.connect();
  assert.deepEqual(await client.getActiveAlarms(1031), { result: 0, alarmList: [] });
  assert.deepEqual(await client.getActiveAlarmsAsync(), []);
  assert.deepEqual(await client.getActiveAlarmsAsync(1031), []);
  await client.disconnect();
});
test('mutable tag read/write helpers use negotiated batching and preserve tag quality', async t => {
  const written = [];
  const { client, stats } = await fakePlc(t, { clientOptions: { enableWrites: true }, onWrite: values => written.push(...values.map(value => value.value)) });
  await client.connect();
  const tags = Array.from({ length: 5 }, (_, index) => new PlcTagDInt(`tag${index}`, ItemAddress.datablock(1, index + 2), 7));
  assert.equal(await client.readTags(tags.values()), 0);
  assert.deepEqual(tags.map(tag => tag.value), [42, 43, 42, 43, 42]);
  assert.ok(tags.every(tag => tag.quality === 0xc0 && tag.lastReadError === 0n));
  tags.forEach((tag, index) => { tag.value = index + 100; });
  assert.equal(await client.writeTags(tags), 0); assert.deepEqual(written, [100, 101, 102, 103, 104]);
  assert.equal(stats().writes, 3); assert.ok(tags.every(tag => tag.lastWriteError === 0n));
  await client.disconnect();
});
test('aggregate tag API reads and writes scalar wire elements across negotiated batches', async t => {
  const written = [];
  const { client, stats } = await fakePlc(t, { clientOptions: { enableWrites: true }, onWrite: values => written.push(...values.map(v => v.value)) });
  await client.connect();
  const tag = S7CommPlusProtocolSymbols.createResolvedPlcTag(Object.assign(new VarInfo(), {
    name: 'DB.Values', accessSequence: '8A0E0001.F', softdatatype: Softdatatype.S7COMMP_SOFTDATATYPE_DINT,
    arrayElementCount: 5, arrayDimensions: [new S7CommPlusArrayDimension(-2, 5)] }));
  const read = await client.readTagsAsync([tag]);
  assert.equal(read.items.length, 1); assert.equal(read.items[0].tag, tag); assert.equal(read.items[0].isSuccess, true);
  assert.deepEqual(tag.value, [42, 43, 42, 43, 42]);
  tag.value = [100, 101, 102, 103, 104];
  const write = await client.writeTagsAsync([tag]); assert.equal(write.items[0].isSuccess, true);
  assert.deepEqual(written, tag.value); assert.equal(stats().writes, 3);
  tag.value = [1]; await assert.rejects(client.writeTagsAsync([tag]), error => error.name === 'S7CommPlusConnectionException'
    && error.errorCode === S7Consts.errCliFunctionRefused && /requires 5 values/.test(error.cause?.message)); assert.equal(stats().writes, 3);
  await client.disconnect();
  assert.deepEqual((await client.readTagsAsync([])).items, []);
  assert.deepEqual((await client.writeTagsAsync([])).items, []);
});
test('CPU start and stop use acknowledged native writes and honor write opt-in', async t => {
  const states = [];
  const { client } = await fakePlc(t, { clientOptions: { enableWrites: true }, cpuControl: states });
  await client.connect();
  await Promise.all([client.stopCpuAsync(), client.startCpuAsync()]);
  assert.deepEqual(states, [1, 3]); await client.disconnect();
  const { client: disabled } = await fakePlc(t, { cpuControl: states });
  await assert.rejects(disabled.startCpuAsync(), { name: 'S7CommPlusWriteDisabledException' });
  await assert.rejects(disabled.stopCpuAsync(), { name: 'S7CommPlusWriteDisabledException' });
  assert.deepEqual(states, [1, 3]);
});
test('native trace client creates, receives blob notifications and detaches over TLS', { timeout: 5000 }, async t => {
  const { client } = await fakePlc(t, { trace: true, clientOptions: { enableWrites: true, requestTimeout: 2000 } }); await client.connect();
  const request = Object.assign(new S7CommPlusTisTraceRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]), interpretationBlob: Buffer.from([3]) });
  const options = Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: 1000 });
  const subscription = await client.openTisTraceAsync(request, options);
  const [event] = await once(subscription, 'notificationReceived');
  assert.deepEqual(event.notification.rawResult, Buffer.from([11, 12]));
  assert.deepEqual(event.notification.rawLargeBuffer, Buffer.from([21])); assert.equal(event.notification.jobEnabled, true);
  await subscription.stopAsync(); assert.equal(subscription.state, S7CommPlusSubscriptionState.Stopped);
  await client.disconnect();
});
test('native block online view decodes watch values and retains a private result model', { timeout: 5000 }, async t => {
  const { client } = await fakePlc(t, { trace: true, watch: true, clientOptions: { requestTimeout: 2000 } }); await client.connect();
  const request = Object.assign(new S7CommPlusTisWatchRequest(), { requestBlob: Buffer.from([1]), triggerBlob: Buffer.from([2]) });
  const point = Object.assign(new S7CommPlusTisWatchPointModel(), { networkId: 'network', uid: 'point', rloOffset: -1 });
  point.values.push(Object.assign(new S7CommPlusTisValueModel(), { valueOffset: 0, byteLength: 2, dataType: 'UInt', uid: 'value' }));
  request.resultModel.watchPoints.push(point);
  // This test verifies pushed values. A short deadline can select the separately
  // tested polling fallback while concurrent crypto tests delay the fake peer.
  const subscription = await client.openBlockOnlineViewAsync(request, Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: 1000 }));
  point.values[0].valueOffset = 99;
  const [event] = await once(subscription, 'notificationReceived');
  assert.equal(subscription.resultModel.watchPoints[0].values[0].valueOffset, 0);
  assert.equal(event.notification.watchPoints[0].values[0].displayValue, '2828');
  assert.equal(event.notification.watchPoints[0].networkId, 'network');
  assert.equal(event.notification.jobEnabled, true);
  await subscription.stopAsync(); assert.equal(subscription.state, S7CommPlusSubscriptionState.Stopped);
  await client.disconnect();
});
test('native client reads online capabilities and refreshes communication resources', async t => {
  const { client } = await fakePlc(t, { capabilities: true }); await client.connect();
  assert.deepEqual(await client.getOnlineCapabilitiesAsync(), Buffer.from([1, 2, 3]));
  const resources = await client.getCommunicationResourcesAsync();
  assert.equal(resources.tagsPerReadRequestMax, 42); assert.equal(resources.tagsPerWriteRequestMax, 43);
  assert.equal(resources.plcSubscriptionsFree, 42); assert.equal(resources.plcAttributesFree, 43); assert.equal(resources.subscriptionMemoryFree, 44);
  await client.disconnect();
});
test('CPU culture, text-list discovery and default alarm languages share native metadata requests', async t => {
  const { client } = await fakePlc(t, { cultureInfo: true, alarmSubscription: true }); await client.connect();
  const info = await client.getCpuCultureInfo(); assert.equal(info.result, 0);
  assert.deepEqual(info.cultureInfo.languageIds, [1031, 1033, 1036, 1040]); assert.equal(info.cultureInfo.primaryCulture.name, 'de-DE');
  const lists = await client.getTextLists(); assert.equal(lists.result, 0); assert.deepEqual(lists.catalog.languageIds, [1031, 1033, 1036, 1040]);
  assert.deepEqual((await client.getTextListsAsync()).languageIds, [1031, 1033, 1036, 1040]);
  assert.deepEqual((await client.getTextListsAsync([1033])).languageIds, [1033]);
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 30; options.creditLimitStep = 0;
  const subscription = await client.subscribeAlarmsAsync(options);
  assert.deepEqual(subscription.languageIds, [1031, 1033, 1036]); assert.equal(subscription.alarmTextLanguageId, 1031);
  await subscription.stopAsync(); await client.disconnect();
});
test('tag subscription creates, updates tags alongside reads, and deletes on stop over TLS', async t => {
  const { client } = await fakePlc(t, { tagSubscription: true }); await client.connect();
  const tag = new PlcTagDInt('Value', ItemAddress.datablock(1, 2), 7);
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 30; options.creditLimitStep = 0;
  const subscription = await client.subscribeTagsAsync([tag], options);
  const event = once(subscription, 'notificationReceived');
  await client.read([ItemAddress.datablock(1, 2)]);
  const [args] = await event;
  assert.equal(args.notification.items[0].tag, tag); assert.equal(tag.value, 456);
  await subscription.stopAsync(); assert.equal(subscription.state, S7CommPlusSubscriptionState.Stopped);
  assert.equal(client.isConnected, true); await client.disconnect();
});
test('alarm subscription lifecycle receives and replays events over TLS and deletes on stop', async t => {
  const { client } = await fakePlc(t, { alarmSubscription: true }); await client.connect();
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 30; options.creditLimitStep = 0;
  const subscription = await client.subscribeAlarmsAsync([1031, 1033], 1031, options);
  const [args] = await once(subscription, 'notificationReceived');
  assert.equal(args.notification.isSuccess, true); assert.deepEqual(args.notification.alarms, []);
  const [replayed] = await once(subscription, 'notificationReceived'); assert.equal(replayed.notification, args.notification);
  await subscription.stopAsync(); assert.equal(subscription.state, S7CommPlusSubscriptionState.Stopped);
  await client.disconnect();
});
test('subscription timeout faults the client and deletes the subscription on the still-live session', async t => {
  const { client } = await fakePlc(t, { tagSubscription: true }); await client.connectAsync();
  const options = Object.assign(new S7CommPlusSubscriptionOptions(), { notificationTimeout: 30, creditLimitStep: 0, maxConsecutiveTimeoutsBeforeFault: 1 });
  const subscription = await client.subscribeTagsAsync([new PlcTagDInt('Value', ItemAddress.datablock(1, 2), 7)], options);
  await assert.rejects(subscription.completion, error => error.isTransient);
  assert.equal(client.state, ConnectionState.Faulted); assert.equal(subscription.state, S7CommPlusSubscriptionState.Faulted);
  assert.equal(client.tagSubscriptions.subscriptions.size, 0); assert.equal(client.sessionInvalidated, false);
  await client.disconnectAsync(); assert.equal(client.state, ConnectionState.Disconnected);
});
test('alarm snapshot uses a separate TLS client and preserves live subscription ownership', async t => {
  const live = await fakePlc(t, { alarmSubscription: true }), snapshot = await fakePlc(t, { activeAlarms: true });
  await live.client.connect(); await snapshot.client.connect();
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 30; options.creditLimitStep = 0;
  await assert.rejects(live.client.subscribeAlarmsWithSnapshotAsync(live.client, [1031]), /separate/);
  const result = await live.client.subscribeAlarmsWithSnapshotAsync(snapshot.client, 1031, options);
  assert.deepEqual(result.activeAlarms, []); assert.equal(result.subscription.alarmTextLanguageId, 1031);
  const [args] = await once(result.subscription, 'notificationReceived'); assert.equal(args.notification.isSuccess, true);
  await result.disposeAsync(); assert.equal(result.subscription.state, S7CommPlusSubscriptionState.Stopped);
  assert.equal(live.client.isConnected, true); assert.equal(snapshot.client.isConnected, true);
  await live.client.disconnect(); await snapshot.client.disconnect();
});
test('failed snapshot disposes the newly created subscription before propagating failure', async t => {
  const live = await fakePlc(t, { alarmSubscription: true }), snapshot = await fakePlc(t);
  await live.client.connect();
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 30; options.creditLimitStep = 0;
  let created;
  const subscribe = live.client.subscribeAlarmsAsync.bind(live.client);
  live.client.subscribeAlarmsAsync = async (...args) => created = await subscribe(...args);
  await assert.rejects(live.client.subscribeAlarmsWithSnapshotAsync(snapshot.client, [1031], 0, null, options), /not connected/);
  assert.equal(created.state, S7CommPlusSubscriptionState.Stopped); assert.equal(live.client.isConnected, true);
  await live.client.disconnect();
});
test('old subscription faults on disconnect and cannot delete objects in a reconnected session', async t => {
  const { client } = await fakePlc(t, { tagSubscription: true }); await client.connect();
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 1000; options.creditLimitStep = 0;
  const subscription = await client.subscribeTagsAsync([new PlcTagDInt('Value', ItemAddress.datablock(1, 2), 7)], options);
  const completion = assert.rejects(subscription.completion, /failed for PLC/);
  await client.disconnect(); await client.connect(); await completion;
  assert.equal(subscription.state, S7CommPlusSubscriptionState.Faulted);
  assert.equal(subscription.faultException.errorCode, 9);
  assert.equal(client.tagSubscriptions.subscriptions.size, 0);
  assert.equal(client.isConnected, true);
  await client.read([ItemAddress.datablock(1, 2)]); await client.disconnect();
});
for (const alarm of [false, true]) test(`${alarm ? 'alarm' : 'tag'} subscription renews credits through wrap without blocking normal requests`, async t => {
  const { client, stats } = await fakePlc(t, { tagSubscription: !alarm, alarmSubscription: alarm, renewCredits: true });
  await client.connect();
  const options = new S7CommPlusSubscriptionOptions(); options.notificationTimeout = 30; options.initialCreditLimit = 255; options.creditLimitStep = 1;
  const tag = new PlcTagDInt('Value', ItemAddress.datablock(1, 2), 7);
  const subscription = alarm ? await client.subscribeAlarmsAsync([1031], 1031, null, options) : await client.subscribeTagsAsync([tag], options);
  const notifications = [];
  const received = new Promise(resolve => subscription.on('notificationReceived', args => {
    notifications.push(args.notification); if (notifications.length === 2) resolve();
  }));
  await Promise.all([received, client.read([ItemAddress.datablock(1, 2)])]);
  // A subsequent round trip proves both one-way credit frames reached the peer.
  await client.read([ItemAddress.datablock(1, 2)]);
  assert.deepEqual(stats().credits, [1, 2]); if (!alarm) assert.equal(tag.value, 789);
  await subscription.stopAsync(); assert.equal(subscription.state, S7CommPlusSubscriptionState.Stopped);
  await client.disconnect();
});
test('native browse serializes multi-request acquisition alongside ordinary reads', async t => {
  const { client } = await fakePlc(t, { browse: true, readValue: body => encodeValue(value(D.RID, 0x90001234), body) });
  await client.connect();
  const [browsed, read] = await Promise.all([client.browse(false), client.read([ItemAddress.datablock(1, 2)])]);
  assert.deepEqual(browsed, { result: 0, varInfoList: [] });
  assert.equal(read[0].value.getValue(), 0x90001234);
  const typeInfo = await client.getTypeInformation(Ids.ObjectOMSTypeInfoContainer);
  // GetTypeInformation flattens the container, which has no children in this fixture.
  assert.equal(typeInfo.result, 0); assert.deepEqual(typeInfo.objList, []);
  await client.disconnect();
});

test('symbolic lookup, aggregate browse and catalogs use C# metadata through fragmented TLS packets', async t => {
  const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_BROWSE_ACQUISITION_VECTORS
    ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'browseAcquisition' && v.mode === 'success');
  assert.equal(vectors.length, 5);
  const replies = new Map();
  for (const v of vectors) for (let index = 0; index < v.requests.length; index++) {
    const request = Buffer.from(v.requests[index], 'hex');
    if (request.readUInt16BE(3) !== F.Explore) continue;
    const id = request.readUInt32BE(14);
    replies.set(`${id}/${v.operation === 'datablocks' || v.operation === 'liveSymbols'}`, Buffer.from(v.replies[index], 'hex'));
  }
  const { client } = await fakePlc(t, { symbolicReplies: (id, filtered) => replies.get(`${id}/${filtered}`)
      ?? replies.get(`${id}/true`) ?? replies.get(`${id}/false`),
    readValue: body => encodeValue(value(D.RID, 1), body), readItemErrors: new Map([[2, 10n]]) });
  await client.connect();
  const expected = vectors.find(v => v.operation === 'liveSymbols').output;
  for (const v of expected) {
    const tag = await client.getPlcTagBySymbol(v.symbol);
    assert.deepEqual(tag ? { className: tag.constructor.name, name: tag.name, access: tag.address.getAccessString(), crc: tag.address.symbolCrc,
      elements: tag.aggregateElements.map(e => e.address.getAccessString()) } : null, v.tag, v.symbol);
  }
  const browsed = await client.browseAsync({ expandPrimitiveArrayElements: false });
  assert.deepEqual(browsed.map(v => v.name), vectors.find(v => v.operation === 'browseAggregate').output.map(v => v.name));
  const names = ['DB測試.Scalar', 'DB測試.Array', 'DB測試.Array[-2]', 'MVar', 'Absent'];
  const tags = await client.getTagsBySymbolsAsync(names);
  assert.deepEqual([...tags].map(([name, tag]) => [name, tag.address.getAccessString()]),
    [['DB測試.Scalar', '8A0E0001.1'], ['DB測試.Array', '8A0E0001.2'], ['DB測試.Array[-2]', '8A0E0001.2.0']]);
  const catalog = await client.createTagAccessorCatalogAsync(names, 'source-metadata');
  assert.equal(catalog.resolvedSymbolCount, 3); assert.deepEqual([...catalog.missingSymbols], ['MVar', 'Absent']);
  await client.disconnect();
});
test('client explores recursive object metadata using the native Explore request class', async t => {
  const { client } = await fakePlc(t);
  await client.connect();
  const objects = await client.explore(0x8a0e0001, [123], true);
  assert.equal(objects.length, 1);
  assert.equal(objects[0].relationId, 0x8a0e0001);
  assert.equal(objects[0].classId, 42);
  assert.equal(objects[0].getAttribute(123).value, 'Metadata測試');
  await client.disconnect();
});
for (const scenario of ['hangRead', 'closeRead']) {
  test(`${scenario} rejects the request and invalidates the session`, async t => {
    const { client } = await fakePlc(t, { [scenario]: true });
    await client.connect();
    await assert.rejects(client.read([ItemAddress.datablock(1, 2)]));
    assert.equal(client.isConnected, false);
  });
}
test('abort cancels an in-flight request and bounded disconnect closes a silent peer', async t => {
  const { client } = await fakePlc(t, { hangRead: true }); await client.connect();
  const controller = new AbortController();
  const read = client.read([ItemAddress.datablock(1, 2)], controller.signal);
  setTimeout(() => controller.abort(), 20);
  await assert.rejects(read, error => error.name === 'S7CommPlusConnectionException'
    && error.isTransient && error.cause === controller.signal.reason); assert.equal(client.isConnected, false);
  const second = await fakePlc(t, { hangDisconnect: true }); await second.client.connect();
  const errors = []; second.client.on('communicationError', event => errors.push(event));
  await second.client.disconnect(); assert.equal(second.client.isConnected, false);
  assert.equal(second.client.state, ConnectionState.Disconnected); assert.equal(errors.length, 1);
  assert.equal(errors[0].exception.name, 'S7CommPlusTimeoutException'); assert.equal(errors[0].exception.operation, 'Disconnect');
});
for (const hangDisconnect of [false, true]) {
  test(`read retry deletes the old live session before reconnecting (disconnect timeout=${hangDisconnect})`, async t => {
    const { client, stats } = await fakePlc(t, { hangDisconnect, clientOptions: { autoReconnect: true } });
    await client.connectAsync();
    const tag = new PlcTagDInt('Value', ItemAddress.datablock(1, 2), 7);
    let calls = 0;
    client.protocolSession.browser.getPlcTagBySymbol = async () => {
      if (++calls === 1) throw new S7CommPlusTimeoutException('GetTagBySymbol', 'test', 0, 'metadata read timed out');
      return tag;
    };
    const errors = []; client.on('communicationError', event => errors.push(event));
    assert.equal(await client.getTagBySymbolAsync('Value'), tag);
    assert.equal(calls, 2); assert.deepEqual(stats().deletions, [0x12345678]);
    assert.equal(client.state, ConnectionState.Connected); assert.equal(client.isConnected, true);
    assert.equal(errors.length, hangDisconnect ? 2 : 1);
    if (hangDisconnect) assert.equal(errors[1].exception.operation, 'Disconnect');
    await client.disconnectAsync();
  });
}
test('accessor catalog creation uses the read retry policy despite its Create method name', async t => {
  const { client, stats } = await fakePlc(t, { clientOptions: { autoReconnect: true } }); await client.connectAsync();
  let calls = 0;
  client.protocolSession.browser.browse = async expand => {
    assert.equal(expand, false);
    if (++calls === 1) throw new S7CommPlusTimeoutException('CreateTagAccessorCatalog', 'test', 0, 'browse timed out');
    return { result: 0, varInfoList: [] };
  };
  const catalog = await client.createTagAccessorCatalogAsync(['Missing'], 'verified-hash');
  assert.equal(calls, 2); assert.equal(catalog.requestedSymbolCount, 1); assert.equal(catalog.resolvedSymbolCount, 0);
  assert.deepEqual(stats().deletions, [0x12345678]); await client.disconnectAsync();
});
test('abort during COTP connection rejects promptly', async t => {
  const { client } = await fakePlc(t, { hangConnect: true });
  const controller = new AbortController();
  const connecting = client.connect(controller.signal); setTimeout(() => controller.abort(), 20);
  await assert.rejects(connecting); assert.equal(client.isConnected, false);
});
for (const [modernAuth, username] of [[false, ''], [false, 'ignored on old firmware'], [true, ''], [true, 'operator']]) {
  test(`TLS password legitimation (${modernAuth ? 'modern' : 'legacy password'}, username=${!!username})`, async t => {
    const { client } = await fakePlc(t, { modernAuth, clientOptions: { password: 'password', username } });
    await client.connect(); assert.equal(client.isConnected, true); await client.disconnect();
  });
}

test('TLS legacy and modern password login accept C#-compatible response integrity differences', async t => {
  for (const modernAuth of [false, true]) {
    const { client } = await fakePlc(t, { modernAuth, badAuthIntegrity: true, clientOptions: { password: 'password' } });
    await client.connect(); assert.equal(client.isConnected, true);
    await client.legitimateAsync('password'); assert.equal(client.isConnected, true);
    await client.disconnect();
  }
});
for (const authCode of [0x8000n, 0xffffn, 0x10000n]) {
  test(`password login uses C# signed-16-bit status interpretation: ${authCode}`, async t => {
    const { client } = await fakePlc(t, { authCode, clientOptions: { password: 'password' } });
    if (authCode < 0x10000n) { await assert.rejects(client.connect(), /Access denied/i); assert.equal(client.isConnected, false); }
    else { await client.connect(); assert.equal(client.isConnected, true); await client.disconnect(); }
  });
}
test('TLS initialization checks protection level without a password and full access skips authentication', async t => {
  for (const clientOptions of [{}, { password: 'password' }]) {
    const attributes = [], logins = [];
    const { client } = await fakePlc(t, { accessLevel: 1, clientOptions, onAuthenticationRead: id => attributes.push(id), onLogin: id => logins.push(id) });
    await client.connect(); assert.equal(client.isConnected, true);
    assert.deepEqual(attributes, [Ids.EffectiveProtectionLevel]); assert.deepEqual(logins, []); await client.disconnect();
  }
});
test('repeated modern TLS login rolls the owned OMS key and reconnect starts from a fresh exporter', async t => {
  const logins = [];
  const { client } = await fakePlc(t, { modernAuth: true, clientOptions: { password: 'password', username: 'operator' }, onLogin: id => logins.push(id) });
  await client.connect(); const firstKey = client.protocolSession.omsSecret;
  await client.legitimateAsync('password', 'operator');
  assert.deepEqual(firstKey, Buffer.alloc(32)); const secondKey = client.protocolSession.omsSecret;
  assert.notEqual(firstKey, secondKey); assert.equal(client.isConnected, true);
  await client.disconnect(); assert.deepEqual(secondKey, Buffer.alloc(32));
  await client.connect(); assert.equal(client.isConnected, true); assert.deepEqual(logins, [Ids.Legitimate, Ids.Legitimate, Ids.Legitimate]);
  await client.disconnect();
});
for (const modernAuth of [false, true]) {
  test(`malformed ${modernAuth ? 'modern' : 'legacy'} password challenge fails TLS initialization and clears session secrets`, async t => {
    const { client } = await fakePlc(t, { modernAuth, authChallenge: Array(modernAuth ? 15 : 19).fill(42), clientOptions: { password: 'password' } });
    await assert.rejects(client.connect(), error => {
      if (!modernAuth) return error.errorCode === S7Consts.errIsoInvalidPDU;
      const expected = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)))
        .find(v => v.kind === 'legitimationChallenge' && v.length === 15);
      assert.equal(error.cause?.name, expected.errorType);
      assert.equal(error.cause?.message, expected.message);
      return true;
    }); assert.equal(client.isConnected, false);
    assert.equal(client.protocolSession.isoTransport, undefined); assert.equal(client.protocolSession.sessionId, 0);
    assert.equal(client.protocolSession.serverSessionVersion, undefined); assert.equal(client.protocolSession.omsSecret, undefined);
  });
}
test('autoReconnect connects on demand and retries one transient read on a fresh session', async t => {
  const { client, stats } = await fakePlc(t, { closeFirstRead: true, clientOptions: { autoReconnect: true } });
  const errors = []; client.on('communicationError', error => errors.push(error));
  const states = []; client.on('connectionStateChanged', event => states.push(event));
  const result = await client.read([ItemAddress.datablock(1, 2)]);
  assert.equal(result[0].value.getValue(), 42); assert.equal(client.isConnected, true);
  assert.equal(stats().reads, 4); assert.equal(errors.length, 1); assert.ok(errors[0] instanceof S7CommPlusCommunicationErrorEventArgs); assert.equal(errors[0].exception.isTransient, true);
  assert.deepEqual(states.map(event => event.newState), [ConnectionState.Connecting, ConnectionState.Connected,
    ConnectionState.Reconnecting, ConnectionState.Disconnecting, ConnectionState.Disconnected, ConnectionState.Reconnecting, ConnectionState.Connected]);
  assert.equal(states[0].oldState, ConnectionState.Disconnected);
  for (let i = 1; i < states.length; i++) assert.equal(states[i].oldState, states[i - 1].newState);
  assert.ok(states.every(event => event.exception === null)); assert.equal(client.state, ConnectionState.Connected);
  await client.disconnect();
});
test('transient read failure emits typed error and Faulted state with the same exception', async t => {
  const { client } = await fakePlc(t, { closeRead: true }); await client.connectAsync();
  const errors = [], states = [];
  client.on('communicationError', event => errors.push(event)); client.on('connectionStateChanged', event => states.push(event));
  let failure;
  await assert.rejects(client.readAsync([ItemAddress.datablock(1, 2)]), error => { failure = error; return error.isTransient; });
  assert.equal(client.state, ConnectionState.Faulted); assert.equal(client.isConnected, false);
  assert.equal(errors.length, 1); assert.equal(errors[0].exception, failure);
  assert.equal(states.length, 1); assert.equal(states[0].oldState, ConnectionState.Connected);
  assert.equal(states[0].newState, ConnectionState.Faulted); assert.equal(states[0].exception, failure);
  await client.disconnectAsync(); assert.equal(client.state, ConnectionState.Disconnected);
  assert.deepEqual(states.slice(1).map(event => event.newState), [ConnectionState.Disconnecting, ConnectionState.Disconnected]);
});
test('communication event args reject missing exceptions and unchanged states do not emit', async () => {
  assert.throws(() => new S7CommPlusCommunicationErrorEventArgs(null), TypeError);
  const client = new S7CommPlusClient({ address: 'localhost' }), states = [];
  client.on('connectionStateChanged', event => states.push(event));
  await client.disconnectAsync(); await client.disposeAsync(); assert.deepEqual(states, []);
  assert.equal(client.state, ConnectionState.Disconnected);
});
test('autoReconnect never retries a write with an uncertain acknowledgment', async t => {
  const { client, stats } = await fakePlc(t, { closeWrite: true, clientOptions: { autoReconnect: true, enableWrites: true } });
  await assert.rejects(client.write([{ address: ItemAddress.datablock(1, 2), value: value(D.DInt, 10) }]));
  assert.equal(stats().writes, 1); assert.equal(stats().reads, 1); assert.equal(client.isConnected, false);
});
test('read retries stop after one failed reconnect', async t => {
  const { client, stats } = await fakePlc(t, { closeRead: true, clientOptions: { autoReconnect: true } });
  await assert.rejects(client.read([ItemAddress.datablock(1, 2)]));
  assert.equal(stats().reads, 3); assert.equal(client.isConnected, false);
});
for (const autoReconnect of [false, true]) test(`out-of-range read item returns a non-transient ISO error without reconnecting (autoReconnect=${autoReconnect})`, async t => {
  const { client, stats } = await fakePlc(t, { badReadIndex: true, clientOptions: { autoReconnect } });
  await client.connect();
  const errors = [];
  client.on('communicationError', args => errors.push(args.exception));
  await assert.rejects(client.read([ItemAddress.datablock(1, 2)]), error =>
    error.errorCode === S7Consts.errIsoInvalidPDU && !error.isTransient && error.operation === 'ReadValues');
  assert.equal(errors.length, 1);
  assert.equal(errors[0].errorCode, S7Consts.errIsoInvalidPDU);
  assert.equal(stats().reads, 2); assert.equal(client.isConnected, true);
  await client.disconnect();
});

test('TLS reads retain C# diagnostic-only integrity handling without reconnecting', async t => {
  const { client, stats } = await fakePlc(t, { badIntegrity: true, clientOptions: { autoReconnect: true } });
  const [result] = await client.read([ItemAddress.datablock(1, 2)]);
  assert.equal(result.value.getValue(), 42); assert.equal(result.isSuccess, true);
  assert.equal(stats().reads, 2); assert.equal(client.isConnected, true);
  await client.disconnect();
});
test('timeout scopes have independent deadlines and restore the configured default', async t => {
  // Leave scheduling margin under the full suite. The second reply still exceeds
  // the first scope, and the final reply still exceeds the configured default.
  const { client } = await fakePlc(t, { readDelays: [60, 600, 60], clientOptions: { requestTimeout: 30 } });
  await client.connect(); const address = ItemAddress.datablock(1, 2);
  await Promise.all([
    client.executeWithTimeoutAsync(500, () => client.read([address])),
    client.executeWithTimeoutAsync(1000, () => client.read([address])),
  ]);
  await assert.rejects(client.read([address]), error => error.name === 'S7CommPlusTimeoutException' && error.isTransient);
  assert.equal(client.isConnected, false);
});
test('canceling a queued operation rejects promptly without closing the active session', async t => {
  const { client, stats } = await fakePlc(t, { readDelays: [100] }); await client.connect();
  const active = client.read([ItemAddress.datablock(1, 2)]);
  const controller = new AbortController(); const queued = client.read([ItemAddress.datablock(1, 3)], controller.signal);
  controller.abort(); await assert.rejects(queued, /abort/i);
  assert.equal(client.isConnected, true); await active; assert.equal(stats().reads, 2);
  await client.disconnect();
});
test('one operation deadline covers all read batches rather than restarting for each reply', async t => {
  // Keep each reply inside the operation budget, but both replies outside it.
  // The first batch has enough scheduling margin under the full parallel suite.
  const { client, stats } = await fakePlc(t, { readDelays: [400, 400], clientOptions: { requestTimeout: 1000 } }); await client.connect();
  await assert.rejects(client.executeWithTimeoutAsync(650, () => client.read([1, 2, 3, 4].map(i => ItemAddress.datablock(1, i)))),
    error => error.name === 'S7CommPlusTimeoutException');
  assert.equal(stats().reads, 3); assert.equal(client.isConnected, false);
});
test('nested timeout scopes restore the outer deadline and reject invalid overrides', async t => {
  const { client } = await fakePlc(t, { readDelays: [60, 40, 60], clientOptions: { requestTimeout: 30 } }); await client.connect();
  await client.executeWithTimeoutAsync(150, async () => {
    await client.read([ItemAddress.datablock(1, 1)]);
    await client.executeWithTimeoutAsync(100, () => client.read([ItemAddress.datablock(1, 2)]));
    await client.read([ItemAddress.datablock(1, 3)]);
  });
  for (const timeout of [0, -1, NaN, Infinity, 0x80000000]) assert.throws(() => client.executeWithTimeoutAsync(timeout, async () => {}), RangeError);
  await client.disconnect();
});
test('connect keeps its dedicated deadline inside a shorter timeout scope', async t => {
  const { client } = await fakePlc(t, { hangConnect: true, clientOptions: { connectTimeout: 40 } });
  const started = Date.now();
  await assert.rejects(client.executeWithTimeoutAsync(1, () => client.connect()), error => error.name === 'S7CommPlusTimeoutException' && error.operation === 'connect');
  assert.ok(Date.now() - started >= 25); assert.equal(client.isConnected, false);
});
test('C#-shaped async read overloads return address and tag batch results over TLS', async t => {
  const { client } = await fakePlc(t, { clientOptions: { enableWrites: true } });
  await client.connectAsync();
  const address = ItemAddress.datablock(1, 2);
  const read = await client.readAsync(new Set([address]));
  assert.equal(read.items.length, 1); assert.equal(read.items[0].address, address);
  assert.equal(read.items[0].isSuccess, true); assert.equal(read.items[0].value.value, 42);
  const tag = new PlcTagDInt('DB1.Value', address);
  const tags = await client.readAsync([tag]);
  assert.equal(tags.items[0].tag, tag); assert.equal(tag.value, 42);
  tag.value = 123;
  const writes = await client.writeAsync([tag]); assert.equal(writes.items[0].isSuccess, true);
  const addressWrites = await client.writeAsync([address], [new ValueDInt(789)]);
  assert.equal(addressWrites.items[0].isSuccess, true); assert.equal(addressWrites.items[0].address, address);
  await client.disconnectAsync(); await client.disposeAsync(); await client.disconnectAsync();
});
test('async batch API validates input and returns empty results without connecting', async () => {
  const client = new S7CommPlusClient({ address: 'localhost' });
  assert.deepEqual((await client.readAsync([])).items, []);
  assert.deepEqual((await client.writeAsync([])).items, []);
  await assert.rejects(client.readAsync(null), TypeError);
  await assert.rejects(client.readAsync([null]), TypeError);
  await assert.rejects(client.readAsync([ItemAddress.datablock(1, 2), new PlcTagDInt('tag', ItemAddress.datablock(1, 3))]), TypeError);
  await assert.rejects(client.writeAsync([new PlcTagDInt('tag', ItemAddress.datablock(1, 2))]), error => error.name === 'S7CommPlusWriteDisabledException');
  assert.throws(() => client.legitimateAsync(null), TypeError);
  assert.equal(client.isConnected, false); await client.disposeAsync();
});
test('public options are detached snapshots of the effective client settings', async () => {
  const client = new S7CommPlusClient({ address: 'localhost', enableWrites: true, requestTimeout: 321 });
  const options = client.options; assert.equal(options.writeEnabled, true); assert.equal(options.autoReconnect, false);
  assert.equal(options.requestTimeout, 321); options.requestTimeout = 1; options.address = 'changed';
  assert.equal(client.options.requestTimeout, 321); assert.equal(client.options.address, 'localhost');
  await client.disposeAsync();
});
test('GetTagBySymbolAsync preserves C# missing, invalid and unexpected failure classifications', async () => {
  const client = new S7CommPlusClient({ address: 'localhost' }); mockConnectedSession(client);
  assert.throws(() => client.getTagBySymbolAsync('  '), TypeError);
  client.protocolSession.browser.getPlcTagBySymbol = async () => null;
  await assert.rejects(client.getTagBySymbolAsync('missing'), error => error.name === 'S7CommPlusConnectionException' && !error.isTransient && error.operation === 'GetTagBySymbol');
  client.protocolSession.browser.getPlcTagBySymbol = async () => { throw Object.assign(new RangeError('outside PLC bounds'), { name: 'ArgumentOutOfRangeException' }); };
  await assert.rejects(client.getTagBySymbolAsync('array[999]'), error => !error.isTransient && /invalid symbolic array syntax/.test(error.message) && error.cause instanceof RangeError);
  client.protocolSession.browser.getPlcTagBySymbol = async () => { throw new Error('malformed metadata'); };
  await assert.rejects(client.getTagBySymbolAsync('broken'), error => error.isTransient && /Unexpected failure/.test(error.message));
  await client.disposeAsync();
});
