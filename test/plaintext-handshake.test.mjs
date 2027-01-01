import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import net from 'node:net';
import { Reader } from '../dist/binary.js';
import { S7CommPlusClientOptions } from '../dist/client-options.js';
import { Functioncode, Ids } from '../dist/constants.js';
import { S7CommPlusSecurityMode as Mode } from '../dist/security.js';
import { S7Consts } from '../dist/net/errors.js';
import { CreateObjectResponse } from '../dist/core/create-object-response.js';
import { ValueUSIntArray, ValueWString } from '../dist/core/primitive-values.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { connectAfterPlaintextProbe, matchesOldFirmwarePlaintextSession } from '../dist/internal/protocol-plaintext.js';

// CPU 1212C FW V2.2 capture from C# PlaintextCreateObjectResponseTests.
const capture = Buffer.from('0132000004ca00000002361102872a8725a100000120821f0000a38169001500a3823200170000013a823b00048200823c00048140823d00048480c040823e00048480c040823f00151b313b36455337203231322d31424433302d30584230203b56322e328240001505323b35333682410003000300a200000000', 'hex');

test('only the exact V2.2 session structure qualifies for automatic plaintext negotiation', () => {
  for (const mutate of [
    r => { r.protocolVersion = 2; }, r => { r.returnValue = 0n; }, r => { r.objectIds[1] = 0; },
    r => { r.objectIds.pop(); }, r => { r.responseObject.classId++; },
    r => r.responseObject.attributes.set(Ids.ServerSessionChallenge, new ValueUSIntArray(new Uint8Array(20))),
    r => r.responseObject.attributes.set(Ids.ObjectVariableTypeName, new ValueWString('fingerprint')),
    r => r.responseObject.attributes.delete(Ids.ServerSessionVersion),
    (_, pdu) => { pdu.offset--; }, (_, pdu) => { pdu.buffer[pdu.buffer.length - 1] = 1; },
    (_, pdu) => { pdu.buffer[pdu.buffer.length - 5] = 0; },
  ]) {
    const pdu = new Reader(Buffer.from(capture)), response = CreateObjectResponse.deserializeFromPdu(pdu);
    assert.equal(matchesOldFirmwarePlaintextSession(response, pdu), true);
    mutate(response, pdu);
    assert.equal(matchesOldFirmwarePlaintextSession(response, pdu), false);
  }
});

function frame(response, sequence) {
  const packet = Buffer.alloc(response.length + 14);
  packet.set([3, 0, 0, 0, 2, 0xf0, 0x80, 0x72, response[0]]);
  packet.writeUInt16BE(packet.length, 2);
  packet.writeUInt16BE(response.length - 1, 9);
  packet.set(response.subarray(1), 11);
  packet.writeUInt16BE(sequence, 18);
  packet.set([0x72, response[0], 0, 0], packet.length - 4);
  return packet;
}

test('only configured plaintext credentials trigger old-firmware legitimation, after setup', async () => {
  for (const password of ['', 'test-password']) {
    const options = Object.assign(new S7CommPlusClientOptions(), { password });
    const session = new S7CommPlusProtocolSession(), calls = [];
    session.sendFunctionAndWait = async request => {
      calls.push(request.functionCode);
      session.receivedPdu = new Reader(request.functionCode === Functioncode.CreateObject
        ? Buffer.from(capture) : Buffer.from('0232000005420000000034000000', 'hex'));
      return 0;
    };
    session.legitimate = async (version, supplied, username, allowOldFirmware) => {
      assert.equal(version, session.serverSessionVersion);
      assert.equal(supplied, password);
      assert.equal(username, options.username);
      assert.equal(allowOldFirmware, true);
      calls.push('login');
      return S7Consts.errCliFunctionRefused;
    };
    const transport = { async sendEmptyDtData() { calls.push('empty'); } };
    assert.equal(await connectAfterPlaintextProbe(session, transport, options, true),
      password ? S7Consts.errCliFunctionRefused : 0);
    assert.deepEqual(calls, [Functioncode.CreateObject, 'empty', Functioncode.SetMultiVariables, ...(password ? ['login'] : [])]);
  }
});

for (const [mode, firmware, result, setup = '0232000005420000000034000000', probe = 'v1'] of [
  [Mode.Auto, 'V2.2', 0],
  [Mode.Auto, 'V2.2', S7Consts.errS7CommPlusLegacyAuthentication, undefined, 'close'],
  [Mode.Auto, 'V2.2', S7Consts.errS7CommPlusLegacyAuthentication, undefined, 'v2'],
  [Mode.Auto, 'V4.5', S7Consts.errS7CommPlusLegacyAuthentication],
  [Mode.Tls, 'V2.2', S7Consts.errInitSslResponse],
  [Mode.LegacyChallenge, 'V2.2', S7Consts.errS7CommPlusLegacyAuthentication],
  [Mode.Plaintext, 'V4.5', 0],
  [Mode.Plaintext, 'V2.2', S7Consts.errCliFunctionRefused, '0232000005420000000034010000'],
]) {
  test(`C# plaintext loopback handshake, ${Mode[mode]} ${firmware}, probe ${probe}, result ${result}`, async t => {
    const attempts = [], sockets = new Set(), session = new S7CommPlusProtocolSession();
    const server = net.createServer(socket => {
      sockets.add(socket);
      socket.on('error', () => socket.destroy());
      const received = [];
      attempts.push(received);
      let buffer = Buffer.alloc(0);
      socket.on('data', data => {
        buffer = Buffer.concat([buffer, data]);
        while (buffer.length >= 4 && buffer.length >= buffer.readUInt16BE(2)) {
          const length = buffer.readUInt16BE(2), request = buffer.subarray(0, length);
          buffer = buffer.subarray(length);
          if (request[5] === 0xe0) { socket.write(Buffer.from('0300000b06d00001000100', 'hex')); continue; }
          if (length === 7) { received.push(request.toString('hex')); continue; }
          const fn = request.readUInt16BE(14), sequence = request.readUInt16BE(18);
          received.push(fn);
          if (fn === Functioncode.InitSsl) {
            if (probe === 'close') { socket.destroy(); return; }
            const rejection = Buffer.from('0132000005a9000000003401', 'hex');
            if (probe === 'v2') rejection[0] = 2;
            // Unrelated sequences, functions and notifications cannot select the security mode.
            const unrelated = Buffer.from('013300000000000000000000', 'hex');
            socket.write(Buffer.concat([frame(rejection, sequence + 1), frame(capture, sequence),
              frame(unrelated, sequence), frame(rejection, sequence)]));
          } else if (fn === Functioncode.CreateObject) {
            const response = Buffer.from(capture);
            response.write(firmware, response.indexOf('V2.2'));
            socket.write(frame(response, sequence));
          } else if (fn === Functioncode.SetMultiVariables) socket.write(frame(Buffer.from(setup, 'hex'), sequence));
          else socket.destroy();
        }
      });
    });
    t.after(() => {
      session.closeTransport();
      for (const socket of sockets) socket.destroy();
      server.close();
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const options = Object.assign(new S7CommPlusClientOptions(), { address: '127.0.0.1', port: server.address().port,
      securityMode: mode, connectTimeout: 5000, requestTimeout: 3000, negotiatedSecurityMode: Mode.Tls });
    assert.equal(await session.connect(options), result, JSON.stringify(attempts));
    assert.equal(options.negotiatedSecurityMode, result ? null : Mode.Plaintext);
    if (result === 0) {
      assert.equal(session.isPlaintextSession, true);
      assert.equal(session.legacyDigestActive, false);
      assert.equal(session.readTimeout, 3000);
      assert.equal(session.sessionId, 938);
      assert.equal(session.sessionId2, 933);
    }
    if (mode === Mode.Tls) assert.deepEqual(attempts, [[Functioncode.InitSsl]]);
    else if (result === S7Consts.errS7CommPlusLegacyAuthentication) {
      assert.equal(attempts.length, mode === Mode.Auto ? 2 : 1);
      if (probe !== 'v1') assert.deepEqual(attempts[0], [Functioncode.InitSsl]);
      assert.equal(attempts.at(-1)[0], Functioncode.CreateObject);
      assert.ok(attempts.flat().every(fn => fn !== Functioncode.SetMultiVariables));
    } else assert.deepEqual(attempts, [[Functioncode.InitSsl, Functioncode.CreateObject, '0300000702f000', Functioncode.SetMultiVariables]]);
  });
}
