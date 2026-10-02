import test from 'node:test';
import assert from 'node:assert/strict';
import { IsoTransport } from '../dist/transport.js';
import { MsgSocket } from '../dist/net/msg-socket.js';
import { S7Consts } from '../dist/net/errors.js';
import { EventEmitter } from 'node:events';

const options = { address: '127.0.0.1', port: 102, localTsap: 0x600,
  remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 };
function stalledSocket(wire) {
  const socket = new EventEmitter(), callbacks = [];
  socket.write = (_bytes, callback) => { callbacks.push(callback); return false; };
  socket.destroy = () => { socket.emit('close'); };
  const msg = new MsgSocket(); msg.tcpSocket = socket; msg.connectedValue = true;
  wire.client.socket = {
    connected: true,
    send: (bytes, size) => msg.send(bytes, size),
    setTimeouts: (receive, send) => { msg.readTimeout = receive; msg.writeTimeout = send; },
    close: () => { msg.close(); return 0; },
  };
  return { msg, callbacks };
}

test('active send queue reports socket timeout once and cancels queued frames', async () => {
  const wire = new IsoTransport(options), { msg, callbacks } = stalledSocket(wire);
  wire.setTransportTimeouts(50, 25);
  let failures = 0;
  const failure = new Promise(resolve => wire.on('failure', error => { failures++; resolve(error); }));
  const active = wire.sendEmptyDtData(), queued = wire.sendEmptyDtData();
  const error = await failure;
  assert.equal(error.errorCode, S7Consts.errTCPSendTimeout); await wire.sendQueue;
  await assert.rejects(active, actual => actual === error);
  await assert.rejects(queued, actual => actual === error);
  assert.equal(wire.closed, true); assert.equal(msg.connected, false); assert.equal(callbacks.length, 1);
  for (const callback of callbacks) callback(); assert.equal(failures, 1);
});

test('active send queue preserves ordering across awaited writes and reports send errors', async () => {
  const wire = new IsoTransport(options), { msg, callbacks } = stalledSocket(wire);
  wire.setTransportTimeouts(50, 1000);
  wire.sendEmptyDtData(); wire.sendEmptyDtData(); wire.sendEmptyDtData();
  await new Promise(resolve => setImmediate(resolve)); assert.equal(callbacks.length, 1);
  callbacks[0](); await new Promise(resolve => setImmediate(resolve)); assert.equal(callbacks.length, 2);
  callbacks[1](); await new Promise(resolve => setImmediate(resolve)); assert.equal(callbacks.length, 3);
  callbacks[2](); await wire.sendQueue; assert.equal(msg.connected, true);
  const failure = new Promise(resolve => wire.once('failure', resolve)); wire.sendEmptyDtData();
  await new Promise(resolve => setImmediate(resolve)); callbacks[3](new Error('write failed'));
  assert.equal((await failure).errorCode, S7Consts.errTCPDataSend); await wire.sendQueue; assert.equal(msg.connected, false);
});

test('active close interrupts a stalled write and suppresses late or queued failures', async () => {
  const wire = new IsoTransport(options), { callbacks } = stalledSocket(wire);
  wire.setTransportTimeouts(1, 10); let failures = 0; wire.on('failure', () => failures++);
  wire.sendEmptyDtData(); wire.sendEmptyDtData(); await new Promise(resolve => setImmediate(resolve));
  wire.close(); await wire.sendQueue; await new Promise(resolve => setTimeout(resolve, 30));
  for (const callback of callbacks) callback(); assert.equal(failures, 1); assert.equal(callbacks.length, 1);
  assert.equal(wire.isConnected, false);
});
