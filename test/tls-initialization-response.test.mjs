import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader } from '../dist/binary.js';
import { Writer } from '../dist/binary.js';
import { S7CommPlusProtocolSession } from '../dist/internal/native-protocol-session.js';
import { Functioncode } from '../dist/constants.js';

test('TLS initialization uses C# response validators and phase-specific failure results', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tlsInitializationResponse');
  assert.equal(cases.length, 12);
  for (const vector of cases) {
    const session = new S7CommPlusProtocolSession(); const stages = []; let activations = 0, closes = 0, limits = 0, logins = 0;
    session.createTransport = () => {
      session.communicationResources.readMax = async () => { limits++; return 0; };
      return { connect: async () => {}, activateTls: async () => { activations++; } };
    };
    session.closeTransport = () => { closes++; return 0; };
    session.sendFunctionAndWait = async request => {
      const stage = request.functionCode === Functioncode.InitSsl ? 'ssl' : request.functionCode === Functioncode.CreateObject ? 'create' : 'setup';
      stages.push(stage); session.receivedPdu = new Reader(Buffer.from(vector.responses[stage], 'hex')); return 0;
    };
    session.legitimate = async () => { logins++; return 0; };
    assert.equal(await session.connect('plc'), vector.result, `${vector.phase}/${vector.mode}`);
    const all = ['ssl', 'create', 'setup'];
    assert.deepEqual(stages, vector.result === 0 ? all : all.slice(0, all.indexOf(vector.phase) + 1));
    assert.equal(activations, vector.result !== 0 && vector.phase === 'ssl' ? 0 : 1);
    assert.equal(closes, vector.result === 0 ? 0 : 1);
    assert.equal(limits, vector.result === 0 ? 1 : 0); assert.equal(logins, limits);
    if (vector.result === 0) { assert.equal(session.sessionId, 42); assert.equal(session.sessionId2, 43); }
  }
});

test('TLS initialization preserves C# zero IDs, partial assignments and metadata failures', async () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'tlsInitializationMetadata');
  assert.equal(cases.length, 6);
  for (const vector of cases) {
    const session = new S7CommPlusProtocolSession(); let closes = 0, setupHex = null;
    session.createTransport = () => {
      session.communicationResources.readMax = async () => 0;
      return { connect: async () => {}, activateTls: async () => {} };
    };
    session.closeTransport = () => { closes++; return 0; };
    session.legitimate = async () => 0;
    session.sendFunctionAndWait = async request => {
      let bytes;
      if (request.functionCode === Functioncode.InitSsl) bytes = vector.sslHex;
      else if (request.functionCode === Functioncode.CreateObject) bytes = vector.createHex;
      else { const output = new Writer(); request.serialize(output); setupHex = output.build().toString('hex'); bytes = vector.setupResponseHex; }
      session.receivedPdu = new Reader(Buffer.from(bytes, 'hex')); return 0;
    };
    let failure;
    try { assert.equal(await session.connect('plc'), 0); } catch (error) { failure = error; }
    const category = failure instanceof RangeError ? 'index' : failure instanceof TypeError ? 'cast' : failure?.name === 'KeyNotFoundException' ? 'attribute' : failure ? 'other' : null;
    assert.equal(category, vector.category, vector.mode);
    assert.equal(session.sessionId, vector.sessionId); assert.equal(session.sessionId2, vector.sessionId2);
    assert.equal(setupHex, vector.setupHex, vector.mode); assert.equal(closes, 0);
  }
});

test('native cancellation during TLS initialization still owns transport cleanup', async () => {
  const session = new S7CommPlusProtocolSession(), controller = new AbortController(); let closes = 0, sends = 0;
  const reason = new Error('canceled');
  session.createTransport = () => ({ connect: async () => { controller.abort(reason); } });
  session.closeTransport = () => { closes++; return 0; };
  session.sendFunctionAndWait = async () => { sends++; return 0; };
  await assert.rejects(session.initializeTlsServerSession({ address: 'plc', port: 102, localTsap: 0x600,
    remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 5000 }, controller.signal), error => error === reason);
  assert.equal(closes, 1); assert.equal(sends, 0);
});
