import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7Client } from '../dist/net/s7-client.js';
import { IsoTransport } from '../dist/transport.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusClientOptions } from '../dist/client-options.js';
import { Reader } from '../dist/binary.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'isoEmptySendFailure');
const transportOptions = { address: 'plc', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 5000 };
function memoryTransport(v, send) {
  return { connected: v.connected, async send(bytes, size = bytes.length) { send(Buffer.from(bytes.subarray(0, size))); return v.sendResult; },
    close() { return 0; }, dispose() {}, setTimeouts() {} };
}

test('empty COTP send results and bytes match C# for connected and closed transports', async () => {
  assert.equal(vectors.length, 10);
  for (const v of vectors) {
    let sent = Buffer.alloc(0);
    const client = new S7Client(() => memoryTransport(v, bytes => { sent = bytes; }));
    assert.equal(await client.sendEmptyDtData(), v.result);
    assert.equal(client.lastError(), v.lastError);
    assert.equal(sent.toString('hex'), v.hex);
    await client.dispose();
  }
});

test('legacy handshake awaits empty COTP send and stops before parsing on each C# transport failure', async () => {
  for (const v of vectors.filter(v => v.result !== 0)) {
    const wire = new IsoTransport(transportOptions), options = Object.assign(new S7CommPlusClientOptions(), { address: 'plc' });
    const session = new S7CommPlusProtocolSession();
    let release, started;
    const start = new Promise(resolve => { started = resolve; });
    const completion = new Promise(resolve => { release = resolve; });
    wire.client.socket = memoryTransport(v, () => {});
    // Pause the underlying method, including its closed-socket guard.
    const sendEmpty = wire.client.sendEmptyDtData.bind(wire.client);
    wire.client.sendEmptyDtData = async () => { started(); await completion; return sendEmpty(); };
    wire.connect = async () => {};
    session.createTransport = () => { session.wireTransport = wire; return wire; };
    let exchanges = 0, keyLookups = 0, settled = false;
    session.sendFunctionAndWait = async () => { exchanges++; session.receivedPdu = new Reader(Buffer.alloc(0)); return 0; };
    session.legacyChallenge.tryCreateLegacyAuthentication = () => { keyLookups++; throw new Error('unexpected authentication'); };
    const operation = session.connectLegacyChallengeCore(transportOptions, options, 1);
    const outcome = operation.then(result => { settled = true; return result; }, error => { settled = true; throw error; });
    await start; await new Promise(resolve => setImmediate(resolve));
    assert.equal(settled, false); assert.equal(exchanges, 1); assert.equal(keyLookups, 0); assert.equal(session.sessionId, 0);
    release();
    assert.equal(await outcome, v.result);
    assert.equal(wire.closed, true); assert.equal(exchanges, 1); assert.equal(keyLookups, 0); assert.equal(session.sessionId, 0);
  }
});
