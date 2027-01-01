import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, X509Certificate } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Duplex } from 'node:stream';
import { createSecureContext, TLSSocket } from 'node:tls';
import { S7Client } from '../dist/net/s7-client.js';
import { S7Consts } from '../dist/net/errors.js';
import { S7CommPlusClientOptions } from '../dist/client-options.js';
import { S7CommPlusReceiveChannel, ReceivedS7PlusPdu } from '../dist/internal/receive-channel.js';
import { IsoTransport } from '../dist/transport.js';

const cert = readFileSync(new URL('./fixtures/server-cert.pem', import.meta.url));
const key = readFileSync(new URL('./fixtures/server-key.pem', import.meta.url));
const leaf = new X509Certificate(cert).raw;
const pin = createHash('sha256').update(leaf).digest();

test('TLS validates the DER leaf before exporting application secrets and isolates validator mutations and errors', async () => {
  for (const mode of ['pin', 'validator', 'both', 'reject', 'throw', 'mismatch']) {
    const options = new S7CommPlusClientOptions();
    if (mode !== 'validator') options.serverCertificateSha256Pin = mode === 'mismatch' ? Buffer.alloc(32) : pin;
    let inspected;
    if (mode !== 'pin') options.serverCertificateValidator = bytes => {
      inspected = Buffer.from(bytes);
      bytes.fill(0);
      if (mode === 'throw') throw new Error('confidential callback detail');
      return mode !== 'reject';
    };
    const client = new S7Client();
    const tunnel = new Duplex({
      read() {},
      write(bytes, _encoding, done) {
        client.sslConnector?.readCompleted(bytes, bytes.length);
        done();
      }
    });
    const peer = new TLSSocket(tunnel, { isServer: true, secureContext: createSecureContext({ cert, key }) });
    peer.on('error', () => {});
    client.writeEncryptedData = (bytes, offset, count) => { tunnel.push(Buffer.from(bytes.subarray(offset, offset + count))); };
    try {
      const result = await client.sslActivate(options.tlsBackend, {}, options);
      assert.deepEqual(options.observedServerCertificate, leaf, mode);
      assert.deepEqual(inspected, ['pin', 'mismatch'].includes(mode) ? undefined : leaf, mode);
      if (['mismatch', 'throw', 'reject'].includes(mode)) {
        assert.equal(result, S7Consts.errTlsServerCertificateRejected);
        assert.equal(client.lastErrorDetail, 'TLS server certificate rejected.');
        assert.equal(client.getOmsExporterSecret(), null);
      } else {
        assert.equal(result, 0, mode);
        assert.equal(client.getOmsExporterSecret().length, 32);
        const plaintext = [];
        client.onDataReceived = data => plaintext.push(data);
        await new Promise((resolve, reject) => peer.write('reply', error => error ? reject(error) : resolve()));
        await client.sslConnector.completeInput(1000);
        assert.deepEqual(Buffer.concat(plaintext), Buffer.from('reply'));
      }
    } finally { client.sslDeactivate(); peer.destroy(); tunnel.destroy(); }
  }
});

test('TLS drains buffered plaintext before reporting peer EOF, suppressing notification during local shutdown', async () => {
  for (const local of [false, true]) {
    const events = [];
    const client = new S7Client(() => ({ connected: true, async receive() { return S7Consts.errTCPConnectionReset; }, close() {} }));
    client.recvTimeout = 5000;
    client.sslActive = true;
    client.sslConnector = {
      async completeInput(timeout) {
        assert.equal(timeout, 2000);
        await new Promise(resolve => setImmediate(resolve));
        const reply = Buffer.from('final reply');
        client.onPlaintextData(reply, 5);
        reply.fill(0);
        if (local) client.stopReceive = true;
      },
      dispose() { events.push('disposed'); }
    };
    client.onDataReceived = data => events.push(data);
    client.onReceiveError = error => events.push(error);
    await client.runThread();
    assert.deepEqual(events, [Buffer.from('final'), ...(local ? [] : [S7Consts.errTCPConnectionReset]), 'disposed']);
  }
});

test('receive queue completion preserves pending replies and refuses new writes', async () => {
  const queue = new S7CommPlusReceiveChannel(), reply = new ReceivedS7PlusPdu(null, 42);
  assert.ok(queue.tryWrite(reply));
  queue.complete();
  assert.equal(queue.tryWrite(reply), false);
  assert.equal(await queue.readAsync(100), reply);
  assert.equal((await queue.readAsync(100)).errorCode, S7Consts.errTCPNotConnected);
});

test('large multi-variable reads span COTP fragments with a single S7 header and terminal EOT', async () => {
  const transport = new IsoTransport({ address: 'localhost', port: 102, localTsap: 0x600,
    remoteTsap: Buffer.alloc(1), connectTimeout: 1000 });
  const packets = [];
  transport.client.socket = { connected: true, async send(data) { packets.push(Buffer.from(data)); return 0; }, close() {} };
  transport.client.negotiatedPdu = transport.tpduSize = 128;
  const payload = Buffer.alloc(300, 9);
  await transport.send(payload, 2, true, true);
  assert.deepEqual(packets.map(p => p[6]), [0, 0, 128]);
  assert.deepEqual(Buffer.concat(packets.map(p => p.subarray(7))),
    Buffer.concat([Buffer.from('7202012c', 'hex'), payload, Buffer.from('72020000', 'hex')]));
  transport.close();
});
