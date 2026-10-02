import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { IsoTransport } from '../dist/transport.js';
import { Writer } from '../dist/binary.js';
import { FrameDecoder, frames } from '../dist/protocol.js';

test('native COTP transport carries legacy protected PDUs, empty DT and renewed keys', { timeout: 5000 }, async t => {
  const key = Buffer.alloc(24, 3), nextKey = Buffer.alloc(24, 5), payload = Buffer.from([0x31, 1, 2, 3]);
  const sockets = new Set(); let emptyDt = 0, round = 0;
  const server = createServer(socket => {
    sockets.add(socket); socket.on('close', () => sockets.delete(socket));
    let buffer = Buffer.alloc(0), connected = false;
    const decoder = new FrameDecoder(); decoder.setLegacySessionKey(key);
    socket.on('data', bytes => {
      buffer = Buffer.concat([buffer, bytes]);
      while (buffer.length >= 4 && buffer.length >= buffer.readUInt16BE(2)) {
        const packet = buffer.subarray(0, buffer.readUInt16BE(2)); buffer = buffer.subarray(packet.length);
        if (!connected) {
          assert.equal(packet[5], 0xe0); connected = true;
          socket.write(Buffer.from([3, 0, 0, 14, 9, 0xd0, 0, 1, 0, 0, 0, 0xc0, 1, 10]));
          continue;
        }
        if (packet.length === 7) { assert.equal(packet[6], 0); emptyDt++; continue; }
        for (const pdu of decoder.push(packet.subarray(7))) {
          assert.deepEqual(pdu, Buffer.concat([Buffer.from([3]), payload]));
          const response = Buffer.concat(frames(Buffer.from([0x32, round]), 3, 987, round === 0 ? key : nextKey));
          const wire = new Writer().u8(3).u8(0).u16(7 + response.length).u8(2).u8(0xf0).u8(0x80).bytes(response).build();
          // Exercise an incomplete TPKT header and body on the real socket.
          socket.write(Buffer.concat([Buffer.from([3, 0, 0, 7, 2, 0xf0, 0]), wire.subarray(0, 2)]));
          socket.write(wire.subarray(2));
          round++; decoder.setLegacySessionKey(nextKey);
        }
      }
    });
  });
  t.after(() => { for (const socket of sockets) socket.destroy(); server.close(); });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const transport = new IsoTransport({ address: '127.0.0.1', port: server.address().port, localTsap: 0x100, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
  t.after(() => transport.close());
  await transport.connect(); transport.setLegacySessionKey(key); transport.sendEmptyDtData();
  let response = once(transport, 'pdu'); transport.send(payload, 3);
  assert.deepEqual((await response)[0], Buffer.from([3, 0x32, 0]));
  transport.setLegacySessionKey(nextKey);
  response = once(transport, 'pdu'); transport.send(payload, 3);
  assert.deepEqual((await response)[0], Buffer.from([3, 0x32, 1]));
  assert.equal(emptyDt, 1); assert.equal(round, 2);
  assert.throws(() => transport.send(Buffer.alloc(65503), 3), /single-frame/);
});

test('real socket receive resumes after a partial-packet timeout without dropping the connection', { timeout: 5000 }, async t => {
  const sockets = new Set(), timers = new Set();
  const payload = Buffer.from([0x32, 1, 2, 3]);
  const frame = Buffer.concat(frames(payload, 2, 987));
  const packet = new Writer().u8(3).u8(0).u16(frame.length + 7).u8(2).u8(0xf0).u8(0x80).bytes(frame).build();
  const server = createServer(socket => {
    sockets.add(socket); socket.on('close', () => sockets.delete(socket));
    socket.once('data', () => {
      socket.write(Buffer.from([3, 0, 0, 14, 9, 0xd0, 0, 1, 0, 0, 0, 0xc0, 1, 10]));
      socket.once('data', () => {
        socket.write(packet.subarray(0, 5));
        const timer = setTimeout(() => { timers.delete(timer); socket.write(packet); }, 100);
        timers.add(timer);
      });
    });
  });
  t.after(() => { for (const timer of timers) clearTimeout(timer); for (const socket of sockets) socket.destroy(); server.close(); });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const wire = new IsoTransport({ address: '127.0.0.1', port: server.address().port,
    localTsap: 0x100, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
  t.after(() => wire.close()); await wire.connect(); wire.setTransportTimeouts(20, 1000);
  const response = once(wire, 'pdu'); wire.sendEmptyDtData();
  assert.deepEqual((await response)[0], Buffer.concat([Buffer.from([2]), payload]));
  assert.equal(wire.isConnected, true); assert.equal(wire.client.recvTimeout, 20);
});
