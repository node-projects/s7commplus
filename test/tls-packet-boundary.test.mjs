import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:tls';
import { connect } from 'node:net';
import { once } from 'node:events';
import { NodeTlsConnector, S7Consts } from '../dist/index.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';

test('real Node TLS records retain C# connector callback boundaries, parser failures and raw receive state', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tlsPacketBoundary');
  assert.equal(cases.length, 24);
  const server = createServer({
    key: readFileSync(new URL('./fixtures/server-key.pem', import.meta.url)),
    cert: readFileSync(new URL('./fixtures/server-cert.pem', import.meta.url)),
    minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3'
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  try {
    for (const v of cases) {
      const label = `${v.version}/${v.mode}`;
      const accepted = once(server, 'secureConnection');
      const socket = connect(server.address().port, '127.0.0.1'); await once(socket, 'connect');
      const session = new NativeProtocolSession(), wire = session.createTransport({ address: '127.0.0.1', port: 102,
        localTsap: 0x600, remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
      const client = wire.client, callbacks = [], errors = [];
      let failure, delivered;
      const onDataReceived = client.onDataReceived;
      client.onDataReceived = (bytes, length) => {
        callbacks.push(bytes.subarray(0, length).toString('hex'));
        try { onDataReceived(bytes, length); }
        catch (error) { failure = error; throw error; }
      };
      const connector = new NodeTlsConnector({
        writeData(bytes, length) { return new Promise((resolve, reject) => socket.write(bytes.subarray(0, length), error => error ? reject(error) : resolve())); },
        onDataAvailable() { try { client.onDataAvailable(); } finally { delivered?.(); } },
        onSslError(code, detail) { errors.push({ code, detail }); client.onSslError(code, detail); }
      }, { rejectUnauthorized: false });
      client.sslConnector = connector;
      socket.on('data', bytes => connector.readCompleted(bytes, bytes.length));
      socket.on('error', () => {});
      let peer;
      try {
        // Supply a raw TCP TLS tunnel instead of an ISO tunnel; retain the
        // adapter's actual activation and S7Client plaintext callback paths.
        client.sslActivate = async () => { await connector.startHandshake(5000); return 0; };
        await wire.activateTls(); [peer] = await accepted; peer.on('error', () => {});
        session.lastError = 123;
        for (const hex of v.records) {
          let timer;
          const received = new Promise((resolve, reject) => {
            delivered = resolve; timer = setTimeout(() => reject(new Error(`Missing TLS callback ${label}`)), 5000);
          });
          try { peer.write(Buffer.from(hex, 'hex')); await received; }
          finally { clearTimeout(timer); delivered = undefined; }
          if (failure) break;
        }
        if (v.lateRecord) {
          // Observe the late record at TLSSocket, even when the connector's
          // plaintext reader has stopped; no timing-based absence assertion.
          const received = once(connector.socket, 'data', { signal: AbortSignal.timeout(5000) });
          peer.write(Buffer.from(v.lateRecord, 'hex'));
          const [bytes] = await received; assert.equal(bytes.toString('hex'), v.lateRecord, label);
        }
        assert.deepEqual(callbacks, v.callbacks, label);
        assert.equal(failure?.name ?? null, v.errorType, label);
        assert.equal(failure?.message ?? null, v.message, label);
        assert.deepEqual(errors, v.errors, label);
        assert.equal(client.lastError(), v.clientLastError, label);
        assert.equal(client.lastErrorDetail, v.clientDetail, label);
        assert.equal(session.lastError, v.lastError, label);
        assert.equal(wire.decoder.version !== undefined, v.fragmented, label);
        for (const expected of v.reads) {
          const actual = session.tryDequeueReceivedPdu();
          if (expected.result === S7Consts.errCliJobTimeout) assert.equal(actual, null, label);
          else assert.deepEqual({ result: actual.errorCode, hex: actual.pdu?.buffer.toString('hex') ?? null }, expected, label);
        }
      } finally { connector.dispose(); socket.destroy(); peer?.destroy(); session.closeTransport(); }
    }
  } finally { server.close(); await once(server, 'close'); }
});
