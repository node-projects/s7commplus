import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NodeTlsConnector } from '../dist/index.js';
import { EventEmitter } from 'node:events';
import { S7Consts } from '../dist/net/errors.js';

test('single Node TLS backend retains C# queue, exporter ownership and disposed method behavior', () => {
  const expected = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).find(v => v.kind === 'tlsConnector'); assert.ok(expected);
  const connector = new NodeTlsConnector({ writeData() {}, onDataAvailable() {}, onSslError() {} });
  const bytes = Buffer.alloc(5, 0xcc), empty = connector.receive(bytes, 5);
  connector.decryptedData.push(Buffer.from([1, 2, 3, 4]));
  const truncated = connector.receive(bytes, 2), afterTruncated = bytes.toString('hex'), after = connector.receive(bytes, 5);
  const secret = Buffer.from(Array.from({ length: 32 }, (_, i) => i)); connector.omsExporterSecret = secret;
  connector.getOmsExporterSecret()[0] = 255;
  const retained = connector.getOmsExporterSecret().toString('hex'); connector.dispose(); connector.dispose();
  const rejects = action => { try { action(); return false; } catch { return true; } };
  const rejectedReceive = rejects(() => connector.receive(bytes, 5)), rejectedWrite = rejects(() => connector.write(bytes, 1));
  const rejectedSecret = rejects(() => connector.getOmsExporterSecret()); connector.readCompleted(Buffer.from([1]), 1);
  assert.deepEqual({ kind: 'tlsConnector', empty, truncated, afterTruncated, after, retained,
    cleared: secret.every(value => value === 0), rejectedReceive, rejectedWrite, rejectedSecret }, expected);
  assert.throws(() => new NodeTlsConnector(null), /dataSink/);
});

test('disposing the TLS connector interrupts a pending handshake and cancels its deadline', async () => {
  let errors = 0;
  const connector = new NodeTlsConnector({ writeData() {}, onDataAvailable() {}, onSslError() { errors++; } }, { rejectUnauthorized: false });
  const handshake = connector.startHandshake(1000);
  const rejected = assert.rejects(handshake, /disposed/);
  connector.dispose(); await rejected;
  assert.equal(connector.finishHandshake, undefined);
  assert.equal(errors, 0);
});

test('stalled TLS writes expire with the native send-timeout code and disposal rejects pending writes', async () => {
  const connector = new NodeTlsConnector({ writeData() {}, onDataAvailable() {}, onSslError() {} });
  const socket = Object.assign(new EventEmitter(), { write() {}, destroy() {} });
  connector.secure = socket;
  connector.writeTimeoutMilliseconds = 10;
  await assert.rejects(connector.write(Buffer.from([1]), 1), error => error.errorCode === S7Consts.errTCPSendTimeout);
  assert.equal(connector.pendingWrites.size, 0);
  connector.writeTimeoutMilliseconds = 1000;
  const pending = assert.rejects(connector.write(Buffer.from([2]), 1), /disposed/);
  connector.dispose(); await pending;
  assert.equal(connector.pendingWrites.size, 0); assert.equal(socket.listenerCount('close'), 0);
});
