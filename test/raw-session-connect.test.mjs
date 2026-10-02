import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { readFileSync } from 'node:fs';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusConnectionException } from '../dist/exceptions.js';
import { S7Consts } from '../dist/net/errors.js';

test('positional raw session connect returns the actual C# socket result', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'rawSessionConnect');
  assert.equal(cases.length, 6);
  for (const vector of cases) {
    const server = net.createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port; await new Promise(resolve => server.close(resolve));
    const session = new S7CommPlusProtocolSession();
    const remote = vector.remoteHex == null ? null : Buffer.from(vector.remoteHex, 'hex');
    const result = await session.connect('127.0.0.1', 'password', 'user', vector.timeout, port, 0x1234, remote);
    assert.equal(result, vector.result); assert.equal(session.isConnected, vector.connected);
    assert.equal(session.requestTimeoutMilliseconds, vector.readTimeout);
    await session.disconnect(1000);
  }
});

test('raw connect positional defaults, TSAP ownership and exception boundary remain distinct from options connect', async () => {
  const session = new S7CommPlusProtocolSession(), calls = [];
  session.initializeTlsServerSession = async (...args) => { calls.push(args); };
  assert.equal(await session.connect('plc'), 0);
  assert.deepEqual(calls[0], [{ address: 'plc', port: 102, localTsap: 0x600, remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 5000 }, undefined, '', '']);
  const remote = Buffer.from([1, 2]);
  assert.equal(await session.connect('plc', 'pw', 'user', 1234, 1102, 0x1234, remote), 0);
  remote.fill(9); assert.deepEqual(calls[1][0].remoteTsap, Buffer.from([1, 2]));
  assert.equal(session.requestTimeoutMilliseconds, 1234);
  session.initializeTlsServerSession = async () => { throw new S7CommPlusConnectionException('Connect', 'plc', S7Consts.errTCPConnectionFailed, true, 'failed'); };
  assert.equal(await session.connect('plc'), S7Consts.errTCPConnectionFailed);
  const error = new TypeError('unexpected'); session.initializeTlsServerSession = async () => { throw error; };
  await assert.rejects(session.connect('plc'), failure => failure === error);
});
