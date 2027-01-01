import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7Client, S7CommPlusTlsBackend } from '../dist/index.js';
import { S7Consts } from '../dist/net/errors.js';
import { createServer } from 'node:net';
import { once } from 'node:events';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
class MemoryTransport {
  connected = true;
  sent = [];
  input = Buffer.alloc(0);
  position = 0;
  reset(hex) { this.input = Buffer.from(hex, 'hex'); this.position = 0; }
  async connect() { this.connected = true; return 0; }
  setTimeouts(receive, send) { this.timeouts = [receive, send]; }
  async send(buffer, size = buffer.length) { this.sent.push(Buffer.from(buffer.subarray(0, size))); return 0; }
  async receive(buffer, start, size) {
    const count = Math.min(size, this.input.length - this.position);
    this.input.copy(buffer, start, this.position, this.position + count); this.position += count;
    return count === size ? 0 : S7Consts.errTCPReceiveTimeout;
  }
  close() { this.connected = false; return 0; }
  dispose() { this.close(); }
}

test('S7Client packet reception and retry follow actual C# oracle', async () => {
  const cases = vectors.filter(v => v.kind === 'isoPacket' || v.kind === 'isoReceiveTimeout'); assert.equal(cases.length, 25);
  for (const v of cases) {
    const transport = new MemoryTransport(), client = new S7Client(() => transport);
    transport.reset(v.hex ?? v.prefixHex);
    client.lastErrorCode = S7Consts.errTCPDataSend;
    let { length, receiveError } = await client.recvIsoPacket();
    if (v.kind === 'isoReceiveTimeout') {
      assert.equal(length, v.firstLength); assert.equal(receiveError, v.firstResult);
      transport.reset(v.nextHex); ({ length, receiveError } = await client.recvIsoPacket());
    }
    assert.equal(receiveError, v.result);
    assert.equal(client.lastErrorCode, S7Consts.errTCPDataSend);
    assert.equal(length > 0 ? client.pdu.subarray(7, length).toString('hex') : v.kind === 'isoReceiveTimeout' ? '' : null, v.payload);
    await client.dispose();
  }
});

test('S7Client parameters, clamping and unsupported reference ownership match C#', async () => {
  const cases = vectors.filter(v => v.kind === 's7ClientParameter'); assert.equal(cases.length, 60);
  for (const v of cases) {
    const client = new S7Client(), initial = { value: 12345 }, value = { value: v.requested }, actual = { value: 12345 };
    const initialResult = client.getParam(v.parameter, initial), setResult = client.setParam(v.parameter, value), getResult = client.getParam(v.parameter, actual);
    assert.deepEqual({ kind: v.kind, parameter: v.parameter, requested: v.requested, initial: initial.value, initialResult, setResult, getResult, actual: actual.value, value: value.value,
      pdu: client.pduSizeRequested, negotiated: client.negotiatedPduLength(), lastError: client.lastError(), secretNull: client.getOmsExporterSecret() === null }, v);
    await client.dispose();
  }
  assert.equal(S7Consts.p_i32_PDURequest, 10);
});

test('S7Client ISO sends retain C# oversize return versus LastError distinction', async () => {
  const cases = vectors.filter(v => v.kind === 's7ClientSend'); assert.equal(cases.length, 6);
  for (const v of cases) {
    const transport = new MemoryTransport(), client = new S7Client(() => transport), bytes = Buffer.from(Array.from({ length: v.size }, (_, i) => i & 255));
    const result = await client.sendIsoPacket(bytes);
    assert.deepEqual({ kind: v.kind, size: v.size, result, lastError: client.lastError(), hex: transport.sent.at(-1)?.toString('hex') ?? '' }, v);
    await client.dispose();
  }
  const transport = new MemoryTransport(), client = new S7Client(() => transport);
  const result = await client.sendEmptyDtData();
  assert.deepEqual({ kind: 'isoEmptySend', result, hex: transport.sent[0].toString('hex') }, vectors.find(v => v.kind === 'isoEmptySend'));
  await client.dispose();
});

test('S7Client ISO negotiation and connection parameter copy match C#', async () => {
  const cases = vectors.filter(v => v.kind === 's7ClientIsoConnect'); assert.equal(cases.length, 9);
  for (const v of cases) {
    const transport = new MemoryTransport(), client = new S7Client(() => transport); transport.reset(v.packetHex);
    const remote = Buffer.from([1, 2, 3]); client.setConnectionParams('localhost', 0x1234, remote); remote[0] = 255;
    const result = await client.isoConnect();
    assert.deepEqual({ kind: v.kind, exponent: v.exponent, packetHex: v.packetHex, result, negotiated: client.negotiatedPduLength(), hex: transport.sent[0].toString('hex') }, v);
    await client.dispose();
  }
});

test('S7Client TLS ciphertext chunking and packet-header acceptance match actual C#', async () => {
  const chunks = vectors.filter(v => v.kind === 's7ClientWriteData'); assert.equal(chunks.length, 7);
  for (const v of chunks) {
    const transport = new MemoryTransport(), client = new S7Client(() => transport);
    const bytes = Buffer.from(Array.from({ length: v.size }, (_, i) => i & 255));
    await client.writeData(bytes, bytes.length);
    assert.deepEqual({ kind: v.kind, size: v.size, result: client.lastError(), packets: transport.sent.map(packet => packet.toString('hex')) }, v);
    transport.sent.length = 0;
    await client.writeEncryptedData(Buffer.concat([Buffer.of(1, 2), bytes, Buffer.of(3)]), 2, bytes.length);
    assert.deepEqual(transport.sent.map(packet => packet.toString('hex')), v.packets);
    await client.dispose();
  }
  const headers = vectors.filter(v => v.kind === 's7ClientHeaderAcceptance'); assert.equal(headers.length, 6);
  for (const v of headers) {
    const transport = new MemoryTransport(), client = new S7Client(() => transport); transport.reset(v.hex);
    const { length, receiveError } = await client.recvIsoPacket();
    assert.deepEqual({ kind: v.kind, hex: v.hex, result: receiveError, payload: length > 0 ? client.pdu.subarray(7, length).toString('hex') : null }, v);
    await client.dispose();
  }
});

test('S7Client disconnect from a callback defers TLS disposal until callback returns', async () => {
  const transport = new MemoryTransport(), client = new S7Client(() => transport);
  transport.reset('0300000a02f080010203'); let disposed = false, disconnect;
  client.sslConnector = { dispose() { disposed = true; } };
  client.onDataReceived = bytes => {
    assert.equal(bytes.toString('hex'), '010203'); disconnect = client.disconnect(); assert.equal(disposed, false);
  };
  client.startThread(); const receive = client.receiveTask; await receive;
  assert.equal(await disconnect, 0); assert.equal(disposed, true); assert.equal(client.connected, false); assert.equal(client.receiveTask, null);
});

test('S7Client timed-out disconnect forbids reuse until the receive operation finishes', async () => {
  const transport = new MemoryTransport(), client = new S7Client(() => transport); let release;
  transport.receive = () => new Promise(resolve => { release = resolve; });
  client.startThread(); const receive = client.receiveTask; await new Promise(resolve => setImmediate(resolve));
  assert.equal(await client.disconnect(1), S7Consts.errCliDestroying);
  assert.equal(await client.connect(), S7Consts.errCliDestroying);
  release(S7Consts.errTCPDataReceive); await receive;
  assert.equal(await client.disconnect(), 0);
});

test('S7Client receive callback failures notify once and clean up both layers', async () => {
  const transport = new MemoryTransport(), client = new S7Client(() => transport); transport.reset('0300000802f08001');
  let disposed = 0, notified = 0;
  client.sslConnector = { dispose() { disposed++; } };
  client.onDataReceived = () => { throw new Error('data failed'); };
  client.onReceiveError = error => { assert.equal(error, S7Consts.errTCPDataReceive); notified++; throw new Error('notify failed'); };
  client.startThread(); await client.receiveTask;
  assert.equal(disposed, 1); assert.equal(notified, 1); assert.equal(client.connected, false);
  assert.match(client.lastErrorDetail, /Receive failed: Error: data failed.*Receive error callback failed: Error: notify failed/);
});

test('S7Client runs ISO connection, sends and callback disconnect through native sockets', async t => {
  const server = createServer(); server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const accepted = once(server, 'connection'), client = new S7Client();
  t.after(async () => { await client.dispose(); await new Promise(resolve => server.close(resolve)); });
  client.plcPort = server.address().port;
  client.setConnectionParams('127.0.0.1', 0x1234, Buffer.from([1, 2, 3]));
  const connection = client.connect(), [peer] = await accepted;
  t.after(() => peer.destroy());
  let buffered = Buffer.alloc(0);
  const packets = [], waiters = [];
  peer.on('data', data => {
    buffered = Buffer.concat([buffered, data]);
    while (buffered.length >= 4 && buffered.length >= buffered.readUInt16BE(2)) {
      const length = buffered.readUInt16BE(2), packet = Buffer.from(buffered.subarray(0, length)); buffered = buffered.subarray(length);
      if (waiters.length) waiters.shift()(packet); else packets.push(packet);
    }
  });
  const nextPacket = () => packets.length ? Promise.resolve(packets.shift()) : new Promise(resolve => waiters.push(resolve));
  const request = await nextPacket();
  assert.equal(request.toString('hex'), '0300001712e00000000100c0010ac1021234c203010203');
  peer.write(Buffer.from('0300000e09d00000000100c00109', 'hex'));
  assert.equal(await connection, 0); assert.equal(client.negotiatedPduLength(), 512);
  assert.equal(await client.connect(), 0);
  client.setTransportTimeouts(200, 300); assert.equal(client.recvTimeout, 200); assert.equal(client.sendTimeout, 300);
  await client.send(Buffer.from([7, 8, 9])); assert.equal((await nextPacket()).toString('hex'), '0300000a02f080070809');
  let disconnect;
  const delivered = new Promise(resolve => { client.onDataReceived = (bytes, length) => { disconnect = client.disconnect(); resolve([bytes.toString('hex'), length]); }; });
  peer.write(Buffer.from('0300000a02f080010203', 'hex'));
  assert.deepEqual(await delivered, ['010203', 3]); assert.equal(await disconnect, 0);
  if (client.receiveTask) await client.receiveTask;
  assert.equal(client.connected, false); assert.equal(await client.disconnect(), 0);
});

test('S7Client injected connect failure retains error, configuration and closes once on repeated disposal', async () => {
  const transport = new MemoryTransport(); transport.connected = false;
  let calls = 0, args, closes = 0;
  transport.connect = async (...values) => { calls++; args = values; return S7Consts.errTCPConnectionFailed; };
  transport.close = () => { closes++; transport.connected = false; return 0; };
  const client = new S7Client(() => transport);
  client.plcPort = 120; client.connTimeout = 111; client.recvTimeout = 222; client.sendTimeout = 333;
  client.setConnectionParams('1.2.3.4', 0x0600, Buffer.from([1, 2, 3]));
  assert.equal(await client.connect(), S7Consts.errTCPConnectionFailed);
  assert.equal(client.lastError(), S7Consts.errTCPConnectionFailed); assert.equal(calls, 1); assert.deepEqual(args, ['1.2.3.4', 120, 111, 222, 333]);
  assert.equal(closes, 2); // Close the constructor transport, then the failed connection transport.
  await client.disconnect(); await client.dispose(); assert.equal(closes, 2);
  const fresh = new S7Client(() => transport); fresh.setTransportTimeouts(120000, 120000);
  assert.deepEqual(transport.timeouts, [120000, 120000]);
  await fresh.disconnect(); await fresh.disconnect(); await fresh.dispose(); assert.equal(closes, 3);
});

test('both C# backend identifiers use cancellable native TLS setup with receive-owned cleanup', { timeout: 5000 }, async () => {
  for (const backend of [S7CommPlusTlsBackend.OpenSsl, S7CommPlusTlsBackend.BouncyCastle]) {
    const peers = new Set(); let hello;
    const encrypted = new Promise(resolve => { hello = resolve; });
    const server = createServer(peer => {
      peers.add(peer); peer.on('error', () => {});
      peer.once('data', () => {
        peer.write(Buffer.from('0300000e09d00000000100c0010a', 'hex'));
        peer.once('data', bytes => { assert.equal(bytes[7], 0x16); hello(); });
      });
    });
    server.listen(0, '127.0.0.1'); await once(server, 'listening');
    const client = new S7Client(); let errors = 0; client.onReceiveError = () => errors++;
    try {
      client.plcPort = server.address().port; client.connTimeout = 2000;
      client.setConnectionParams('127.0.0.1', 0x600, Buffer.from([1, 2, 3])); assert.equal(await client.connect(), 0);
      const activation = client.sslActivate(backend, { rejectUnauthorized: false }); await encrypted;
      const connector = client.sslConnector; assert.ok(connector);
      assert.equal(await client.disconnect(1000), 0); assert.equal(await activation, S7Consts.errOpenSSL);
      assert.equal(client.connected, false); assert.equal(client.sslConnector, null); assert.equal(client.receiveTask, null);
      assert.equal(client.getOmsExporterSecret(), null); assert.equal(connector.disposed, true); assert.equal(connector.finishHandshake, undefined);
      assert.equal(connector.pendingWrites.size, 0); assert.equal(errors, 0);
      await client.dispose();
    } finally { await client.dispose(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
  }
});

test('native S7Client TLS handshake deadline reports and deactivates its connector', { timeout: 5000 }, async () => {
  const peers = new Set(), server = createServer(peer => {
    peers.add(peer); peer.on('error', () => {}); peer.once('data', () => peer.write(Buffer.from('0300000e09d00000000100c0010a', 'hex')));
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const client = new S7Client(); const errors = []; client.onReceiveError = code => errors.push(code);
  try {
    client.plcPort = server.address().port; client.setConnectionParams('127.0.0.1', 0x600, Buffer.from([1, 2, 3]));
    assert.equal(await client.connect(), 0); client.connTimeout = 20;
    assert.equal(await client.sslActivate(S7CommPlusTlsBackend.BouncyCastle, { rejectUnauthorized: false }), S7Consts.errOpenSSL);
    assert.deepEqual(errors, [S7Consts.errOpenSSL]); assert.equal(client.sslConnector, null); assert.equal(client.sslActive, false);
    assert.equal(client.getOmsExporterSecret(), null); assert.match(client.lastErrorDetail, /TLS handshake timed out/);
    assert.equal(client.connected, true); assert.equal(await client.disconnect(), 0);
  } finally { await client.dispose(); for (const peer of peers) peer.destroy(); await new Promise(resolve => server.close(resolve)); }
});
