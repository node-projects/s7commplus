import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { IsoTransport } from '../dist/transport.js';
import { S7Consts } from '../dist/net/errors.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const empty = Buffer.from('0300000702f000', 'hex'), confirm = Buffer.from('0300000e09d00000000100c0010a', 'hex');
async function connectedWire(t, confirmation = confirm) {
  const sockets = new Set();
  const server = createServer(socket => {
    sockets.add(socket); socket.on('close', () => sockets.delete(socket)); socket.on('error', () => {});
    socket.once('data', () => socket.write(confirmation));
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const accepted = once(server, 'connection');
  const wire = new IsoTransport({ address: '127.0.0.1', port: server.address().port, localTsap: 0x600,
    remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 });
  t.after(async () => { wire.close(); await wire.client.disconnect(); for (const socket of sockets) socket.destroy(); await new Promise(resolve => server.close(resolve)); });
  const connect = wire.connect(), [peer] = await accepted; await connect;
  return { wire, peer };
}

test('active S7Client COTP path matches C# empty/size vectors across socket splits', { timeout: 20000 }, async t => {
  const cases = vectors.filter(v => v.kind === 'isoPacket'); assert.equal(cases.length, 14);
  for (const vector of cases) for (const width of [1, 3, 7, 1024, Infinity]) {
    const { wire, peer } = await connectedWire(t);
    let resolve;
    const result = new Promise(done => { resolve = done; });
    wire.decode = bytes => resolve({ code: 0, payload: bytes.toString('hex') });
    wire.on('failure', error => resolve({ code: error.errorCode, payload: null }));
    const bytes = Buffer.from(vector.hex, 'hex');
    for (let offset = 0; offset < bytes.length && !wire.closed; offset += width) {
      peer.write(bytes.subarray(offset, offset + width));
      await new Promise(done => setImmediate(done));
    }
    assert.deepEqual(await result, { code: vector.result, payload: vector.payload }, `${vector.mode}/${vector.count ?? vector.size}/${width}`);
    wire.close(); await wire.client.disconnect(); peer.destroy();
  }
});

test('active COTP skips confirmation empties and resets its empty guard after each nonempty packet', async t => {
  const { wire, peer } = await connectedWire(t, Buffer.concat([empty, confirm]));
  assert.equal(wire.tpduSize, 1024);
  const decoded = []; let resolve;
  const received = new Promise(done => { resolve = done; });
  wire.decode = bytes => { decoded.push(bytes.toString('hex')); if (decoded.length === 2) resolve(); };
  const packet = Buffer.from('0300000802f08031', 'hex');
  peer.write(Buffer.concat([...Array(16).fill(empty), packet, ...Array(16).fill(empty), packet]));
  await received; assert.deepEqual(decoded, ['31', '31']); assert.equal(wire.isConnected, true);
});

test('active S7Client discards partial packets on timeout and resumes like the C# receive loop', { timeout: 20000 }, async t => {
  const cases = vectors.filter(v => v.kind === 'isoReceiveTimeout'); assert.equal(cases.length, 11);
  for (const vector of cases) {
    const { wire, peer } = await connectedWire(t); wire.setTransportTimeouts(20, 1000);
    const decoded = []; let resolve;
    const received = new Promise(done => { resolve = done; });
    wire.decode = bytes => { decoded.push(bytes.toString('hex')); resolve(); };
    // Observe the actual receive boundary rather than assuming an 80ms sleep
    // guarantees that the socket data and its timeout have both been handled.
    let prefixDelivered = vector.prefixSize === 0, timedOut;
    const timeoutObserved = new Promise(done => { timedOut = done; });
    const tcpSocket = wire.client.socket.socket.tcpSocket;
    if (!prefixDelivered) tcpSocket.once('data', () => { prefixDelivered = true; });
    const receivePacket = wire.client.recvIsoPacket.bind(wire.client);
    wire.client.recvIsoPacket = async () => {
      const packet = await receivePacket();
      if (prefixDelivered && packet.length === 0 && packet.receiveError === vector.firstResult) timedOut();
      return packet;
    };
    peer.write(Buffer.from(vector.prefixHex, 'hex'));
    await timeoutObserved;
    assert.equal(wire.isConnected, true); assert.deepEqual(decoded, []);
    wire.setTransportTimeouts(1000, 1000);
    peer.write(Buffer.from(vector.nextHex, 'hex')); await received;
    assert.deepEqual(decoded, [vector.payload]); wire.close(); await wire.client.disconnect(); peer.destroy();
  }
});

test('active exact-size receive preserves progress and close finishes its reader', async t => {
  const { wire, peer } = await connectedWire(t); wire.setTransportTimeouts(1000, 1000);
  const result = new Promise(resolve => { wire.decode = bytes => resolve(bytes.toString('hex')); });
  peer.write(Buffer.from([3])); await new Promise(resolve => setImmediate(resolve));
  peer.write(Buffer.from([0, 0])); await new Promise(resolve => setImmediate(resolve));
  peer.write(Buffer.from([10, 2, 0xf0, 0x80, 0x31, 0x42, 0x53]));
  assert.equal(await result, '314253');
  peer.write(Buffer.from([3])); wire.close(); await wire.client.disconnect();
  assert.equal(wire.client.receiveTask, null); assert.equal(wire.isConnected, false);
});

test('active outgoing sends retain an in-progress incoming payload', async t => {
  const { wire, peer } = await connectedWire(t);
  const received = new Promise(resolve => { wire.decode = bytes => resolve(bytes.toString('hex')); });
  peer.write(Buffer.from('0300000d02f0801122', 'hex'));
  // Wait for the socket's exact read to copy this incomplete payload.
  for (let attempts = 0; wire.client.pdu[7] !== 0x11 && attempts < 100; attempts++) await new Promise(resolve => setTimeout(resolve, 1));
  assert.equal(wire.client.pdu[7], 0x11); assert.equal(wire.client.pdu[8], 0x22);
  const sent = once(peer, 'data');
  wire.send(Buffer.from([0x31, 1, 2, 3, 4, 5]), 2);
  const [outgoing] = await sent; assert.equal(outgoing[5], 0xf0);
  peer.write(Buffer.from('33445566', 'hex'));
  assert.equal(await received, '112233445566');
});

test('active header handling follows C# acceptance rather than the removed strict parser', async t => {
  const cases = vectors.filter(v => v.kind === 's7ClientHeaderAcceptance'); assert.equal(cases.length, 6);
  for (const vector of cases) {
    const { wire, peer } = await connectedWire(t);
    const received = new Promise(resolve => { wire.decode = bytes => resolve(bytes.toString('hex')); });
    peer.write(Buffer.from(vector.hex, 'hex')); assert.equal(await received, vector.payload);
    wire.close(); await wire.client.disconnect(); peer.destroy();
  }
});
