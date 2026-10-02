import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { MsgSocket, SocketS7Transport } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('MsgSocket defaults and disconnected operations match C#', async () => {
  const expected = vectors.find(v => v.kind === 'msgSocketDefaults'); assert.ok(expected);
  const socket = new MsgSocket();
  assert.deepEqual({ kind: expected.kind, ReadTimeout: socket.readTimeout, WriteTimeout: socket.writeTimeout, ConnectTimeout: socket.connectTimeout,
    LastError: socket.lastError, Connected: socket.connected, send: await socket.send(Buffer.alloc(1), 1), receive: await socket.receive(Buffer.alloc(1), 0, 1) }, expected);
  socket.close();
});

test('native socket and transport match C# exact reads, partial timeout, offset ownership, EOF and cleanup', async () => {
  const cases = vectors.filter(v => v.kind === 'socketTransport'); assert.equal(cases.length, 2);
  for (const expected of cases) {
    let release, sent;
    const released = new Promise(resolve => { release = resolve; });
    const peers = new Set();
    const server = createServer(async peer => {
      peers.add(peer); peer.on('error', () => {});
      let incoming = Buffer.alloc(0);
      for await (const bytes of peer) {
        incoming = Buffer.concat([incoming, bytes]);
        if (incoming.length >= 2) {
          sent = incoming.toString('hex'); peer.write(Buffer.from([1, 2]));
          await released; await new Promise(resolve => peer.end(Buffer.from([3, 4, 5]), resolve)); break;
        }
      }
    });
    server.listen(0, '127.0.0.1'); await once(server, 'listening');
    const socket = expected.wrapped ? new SocketS7Transport() : new MsgSocket();
    try {
      let connect;
      if (expected.wrapped) connect = await socket.connect('127.0.0.1', server.address().port, 2000, 50, 2000);
      else { socket.connectTimeout = 2000; socket.readTimeout = 50; socket.writeTimeout = 2000; connect = await socket.connect('127.0.0.1', server.address().port); }
      const send = await socket.send(Buffer.from([9, 8, 7]), 2);
      const bytes = Buffer.alloc(9, 0xcc), partial = await socket.receive(bytes, 2, 5), connectedAfterTimeout = socket.connected;
      release();
      if (expected.wrapped) socket.setTimeouts(2000, 2000); else socket.readTimeout = 2000;
      const remainder = await socket.receive(bytes, 4, 3), reset = await socket.receive(bytes, 0, 1);
      const closed = socket.close() ?? 0, disconnected = await socket.receive(bytes, 0, 1);
      assert.deepEqual({ kind: expected.kind, wrapped: expected.wrapped, connect, send, partial, connectedAfterTimeout, remainder, reset,
        closed, disconnected, connected: socket.connected, bytes: bytes.toString('hex'), sent }, expected);
    } finally {
      release(); socket.close(); for (const peer of peers) peer.destroy();
      await new Promise(resolve => server.close(resolve));
    }
  }
});

test('closing the transport wakes a pending receive and retains C# receive-failure cleanup', async () => {
  const server = createServer(); const peers = new Set(); server.on('connection', peer => peers.add(peer));
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const transport = new SocketS7Transport();
  try {
    assert.equal(await transport.connect('127.0.0.1', server.address().port, 2000, 0, 2000), 0);
    const pending = transport.receive(Buffer.alloc(1), 0, 1); transport.dispose();
    assert.equal(await pending, S7Consts.errTCPDataReceive); assert.equal(transport.connected, false);
    assert.equal(await transport.send(Buffer.alloc(1)), S7Consts.errTCPNotConnected);
  } finally { transport.dispose(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
});

test('MsgSocket closes a stalled send at its write deadline and leaves no pending callback ownership', async () => {
  const peers = new Set(), server = createServer(peer => peers.add(peer));
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const socket = new MsgSocket();
  try {
    assert.equal(await socket.connect('127.0.0.1', server.address().port), 0);
    socket.writeTimeout = 10;
    // Simulate a socket that accepts a write but never signals completion.
    socket.tcpSocket.write = () => true;
    assert.equal(await socket.send(Buffer.from([1]), 1), S7Consts.errTCPSendTimeout);
    assert.equal(socket.connected, false);
    assert.equal(await socket.send(Buffer.from([2]), 1), S7Consts.errTCPNotConnected);
  } finally { socket.close(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
});

test('async write completion retains its own success after a concurrent receive timeout', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'socketConcurrentReadWrite'); assert.equal(cases.length, 2);
  for (const expected of cases) {
    const peers = new Set(); let release, sent = '', pendingComplete;
    const server = createServer(peer => {
      peers.add(peer); peer.on('data', bytes => { sent += bytes.toString('hex'); }); release = () => peer.write(Buffer.from([0x42]));
    });
    server.listen(0, '127.0.0.1'); await once(server, 'listening');
    const socket = expected.wrapped ? new SocketS7Transport() : new MsgSocket();
    try {
      const connect = expected.wrapped ? await socket.connect('127.0.0.1', server.address().port, 2000, 20, 2000)
        : (socket.readTimeout = 20, await socket.connect('127.0.0.1', server.address().port));
      const msg = expected.wrapped ? socket.socket : socket;
      const originalWrite = msg.tcpSocket.write.bind(msg.tcpSocket);
      msg.tcpSocket.write = (bytes, callback) => originalWrite(bytes, error => { pendingComplete = () => callback(error); });
      const buffer = Buffer.alloc(1), read = socket.receive(buffer, 0, 1), write = socket.send(Buffer.from([0x12, 0x34]), 2);
      const timeout = await read, connectedAfterTimeout = socket.connected;
      for (let attempts = 0; !pendingComplete && attempts < 100; attempts++) await new Promise(resolve => setImmediate(resolve));
      assert.ok(pendingComplete); pendingComplete(); const send = await write;
      release(); if (expected.wrapped) socket.setTimeouts(2000, 2000); else socket.readTimeout = 2000;
      const recovery = await socket.receive(buffer, 0, 1);
      assert.deepEqual({ kind: expected.kind, wrapped: expected.wrapped, connect, send, timeout, connectedAfterTimeout, recovery,
        bytes: buffer.toString('hex'), sent }, expected);
    } finally { socket.close(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
  }
});

test('concurrent receive and stalled send retain separate error codes when the write deadline closes the socket', async () => {
  const peers = new Set(), server = createServer(peer => peers.add(peer));
  server.listen(0, '127.0.0.1'); await once(server, 'listening'); const socket = new MsgSocket();
  try {
    assert.equal(await socket.connect('127.0.0.1', server.address().port), 0); socket.readTimeout = 0; socket.writeTimeout = 10;
    let callback; socket.tcpSocket.write = (_bytes, complete) => { callback = complete; return true; };
    const read = socket.receive(Buffer.alloc(1), 0, 1), write = socket.send(Buffer.from([1]), 1);
    assert.deepEqual(await Promise.all([read, write]), [S7Consts.errTCPDataReceive, S7Consts.errTCPSendTimeout]);
    callback(); assert.equal(socket.connected, false);
    assert.equal(socket.tcpSocket, null); assert.equal(socket.waiters.size, 0);
  } finally { socket.close(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
});

test('pending connect retains its result after a disconnected send and close cancels connection setup', async () => {
  const peers = new Set(), server = createServer(peer => peers.add(peer));
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const socket = new MsgSocket(), closing = new MsgSocket();
  try {
    const connect = socket.connect('127.0.0.1', server.address().port);
    assert.equal(await socket.send(Buffer.from([1]), 1), S7Consts.errTCPNotConnected);
    assert.equal(await connect, 0); assert.equal(socket.connected, true);
    const pending = closing.connect('127.0.0.1', server.address().port), raw = closing.tcpSocket;
    closing.close(); assert.equal(await pending, S7Consts.errTCPConnectionFailed);
    assert.equal(closing.connected, false); assert.equal(raw.destroyed, true);
    assert.equal(raw.listenerCount('connect'), 0);
    assert.equal(raw.listenerCount('error'), 1); // The lifetime error listener remains harmless until GC.
  } finally { socket.close(); closing.close(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
});
