import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TLSSocket, createSecureContext } from 'node:tls';
import { connect, createServer } from 'node:net';
import { Duplex } from 'node:stream';
import { once } from 'node:events';
import { NodeTlsConnector, S7Consts } from '../dist/index.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';

test('TLS shutdown and invalid records retain C# reader publication, raw state and exporter ownership', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tlsLifecycle');
  assert.equal(cases.length, 15);
  const secureContext = createSecureContext({
    key: readFileSync(new URL('./fixtures/server-key.pem', import.meta.url)),
    cert: readFileSync(new URL('./fixtures/server-cert.pem', import.meta.url)),
    minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3'
  });
  let acceptPeer;
  const server = createServer(raw => {
    const tunnel = new Duplex({ read() {}, write(bytes, _encoding, done) { raw.write(bytes, done); } });
    const peer = new TLSSocket(tunnel, { isServer: true, secureContext });
    raw.on('data', bytes => tunnel.push(bytes)); raw.on('error', () => {});
    raw.on('close', () => { peer.destroy(); tunnel.destroy(); });
    peer.on('error', () => {}); peer.once('secure', () => acceptPeer({ raw, peer }));
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  try {
    for (const v of cases) {
      const label = `${v.mode}/${v.seed}`;
      const accepted = new Promise(resolve => { acceptPeer = resolve; });
      const socket = connect(server.address().port, '127.0.0.1'); await once(socket, 'connect');
      const session = new NativeProtocolSession(), wire = session.createTransport({ address: '127.0.0.1', port: 102,
        localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
      const client = wire.client, callbacks = [], errors = [];
      const backendErrors = [];
      let failure, delivered, failWrites = false, throwErrorCallback = false;
      const onDataReceived = client.onDataReceived;
      client.onDataReceived = (bytes, length) => {
        callbacks.push(bytes.subarray(0, length).toString('hex'));
        try { onDataReceived(bytes, length); }
        catch (error) { failure = error; throw error; }
      };
      const connector = new NodeTlsConnector({
        writeData(bytes, length) {
          if (failWrites) throw new Error('Ciphertext write failed.');
          return new Promise((resolve, reject) => socket.write(bytes.subarray(0, length), error => error ? reject(error) : resolve()));
        },
        onDataAvailable() { try { client.onDataAvailable(); } finally { delivered?.(); } },
        onSslError(code, detail) {
          errors.push({ code, detail }); client.onSslError(code, detail);
          if (throwErrorCallback) throw new Error('SSL error callback failed.');
        }
      }, { rejectUnauthorized: false });
      client.sslConnector = connector;
      socket.on('data', bytes => connector.readCompleted(bytes, bytes.length)); socket.on('error', () => {});
      let peer, raw;
      try {
        client.sslActivate = async () => { await connector.startHandshake(5000); return 0; };
        await wire.activateTls(); ({ peer, raw } = await accepted);
        const originalExport = connector.getOmsExporterSecret(); session.lastError = 123;
        for (const hex of v.records) {
          let timer;
          const received = new Promise((resolve, reject) => {
            delivered = resolve; timer = setTimeout(() => reject(new Error(`Missing TLS callback ${label}`)), 5000);
          });
          try { peer.write(Buffer.from(hex, 'hex')); await received; }
          finally { clearTimeout(timer); delivered = undefined; }
          if (failure) break;
        }
        connector.socket.on('error', error => { backendErrors.push(error); });
        failWrites = v.mode === 'badRecordWriteFailure'; throwErrorCallback = v.mode === 'badRecordErrorCallbackThrows';
        const closed = new Promise(resolve => connector.socket.once('close', resolve));
        if (v.rawRecord) {
          const failed = once(connector.socket, 'error', { signal: AbortSignal.timeout(5000) });
          raw.write(Buffer.from(v.rawRecord, 'hex')); await failed;
          connector.socket.destroy();
        } else {
          const ended = once(connector.socket, 'end', { signal: AbortSignal.timeout(5000) });
          peer.end(); await ended;
          // Finish local socket cleanup after the peer's verified close alert.
          connector.socket.destroy();
        }
        let closeTimer;
        try { await Promise.race([closed, new Promise((_, reject) => {
          closeTimer = setTimeout(() => reject(new Error(`TLS socket did not close ${label}`)), 5000);
        })]); } finally { clearTimeout(closeTimer); }
        assert.deepEqual(callbacks, v.callbacks, label);
        assert.equal(failure?.name ?? null, v.errorType, label); assert.equal(failure?.message ?? null, v.message, label);
        assert.equal(errors.length, v.errors.length, label);
        assert.deepEqual(errors.map(error => error.code), v.errors.map(error => error.code), label);
        if (v.rawRecord) {
          // Error detail belongs to the selected TLS backend. Compare the
          // authentication failure and public diagnostic construction instead
          // of substituting BouncyCastle's message for Node's OpenSSL message.
          assert.match(v.errors[0].detail, /bad_record_mac/);
          assert.ok(backendErrors.some(error => /bad record mac/i.test(error.message)), label);
          assert.equal(errors[0].detail, backendErrors[0].message, label);
          if (failWrites) assert.ok(backendErrors.some(error => error.message === 'Ciphertext write failed.'), label);
          assert.equal(client.lastErrorDetail, `OpenSSL reported SSL error -1: ${errors[0].detail}`, label);
        } else {
          assert.deepEqual(errors, v.errors, label); assert.equal(client.lastErrorDetail, v.clientDetail, label);
        }
        assert.equal(client.lastError(), v.clientLastError, label); assert.equal(session.lastError, v.lastError, label);
        assert.equal(wire.decoder.version !== undefined, v.fragmented, label);
        assert.equal(connector.getOmsExporterSecret().equals(originalExport), v.retainedExport, label);
        for (const expected of v.reads) {
          const actual = session.tryDequeueReceivedPdu();
          if (expected.result === S7Consts.errCliJobTimeout) assert.equal(actual, null, label);
          else assert.deepEqual({ result: actual.errorCode, hex: actual.pdu?.buffer.toString('hex') ?? null }, expected, label);
        }
      } finally { connector.dispose(); socket.destroy(); peer?.destroy(); raw?.destroy(); session.closeTransport(); }
    }
  } finally { server.close(); await once(server, 'close'); }
});
