import test from 'node:test';
import assert from 'node:assert/strict';
import { cultureVectors } from './culture-vectors.mjs';
import { Reader, Writer, S7CommPlusMetadataService as Service, S7CommPlusCpuCultureInfo,
  S7CommPlusClient, S7CommPlusClientOptions, S7CommPlusException, S7Consts } from '../dist/index.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';

const vectors = cultureVectors();
const culture = info => info === null ? null : {
  languageIds: info.languageIds, cultures: info.cultures.map(c => ({ lcid: c.lcid, name: c.name })),
  unresolvedLanguageIds: info.unresolvedLanguageIds, primaryLanguageId: info.primaryLanguageId,
  primaryCulture: info.primaryCulture === null ? null : { lcid: info.primaryCulture.lcid, name: info.primaryCulture.name }
};

test('CPU culture models retain C# LCID aliases, filtering, diagnostics and cached descriptor ownership', () => {
  const cases = vectors.filter(v => v.kind === 'cpuCultureModel'); assert.equal(cases.length, vectors.filter(v => v.kind === 'numberCulture').length + 13);
  for (const v of cases) {
    let info = null, failure;
    try { info = new S7CommPlusCpuCultureInfo(v.input); } catch (error) { failure = error; }
    const other = info === null ? null : new S7CommPlusCpuCultureInfo(v.input);
    assert.deepEqual({ output: culture(info), primaryRetained: info === null || info.primaryCulture === null || info.cultures.includes(info.primaryCulture),
      repeatedPrimaryRetained: info === null || info.primaryCulture === info.primaryCulture,
      crossModelRetained: info === null || info.cultures.every((c, i) => c === other.cultures[i]),
      errorType: failure?.name ?? null, message: failure?.message?.replaceAll('\r\n', '\n') ?? null, parameter: failure?.paramName ?? null },
      { output: v.output, primaryRetained: v.primaryRetained, repeatedPrimaryRetained: v.repeatedPrimaryRetained,
        crossModelRetained: v.crossModelRetained, errorType: v.errorType, message: v.message?.replaceAll('\r\n', '\n') ?? null, parameter: v.parameter }, String(v.input));
    if (info) for (const c of info.cultures) { assert.ok(Object.isFrozen(c)); assert.ok(Object.isFrozen(c.numberFormat)); }
  }
});

test('CPU culture discovery retains C# Explore bytes, depth-first selection and validation failures', async () => {
  const cases = vectors.filter(v => v.kind === 'cpuCultureWire'); assert.equal(cases.length, 17);
  for (const v of cases) {
    let requestHex = null, checkCalls = 0, result = null, output = null, failure;
    const session = { sessionId: 1, receivedPdu: new Reader(Buffer.alloc(0)), async sendFunctionAndWait(request) {
      const writer = new Writer(); request.serialize(writer); requestHex = writer.build().toString('hex');
      if (v.responseHex !== null) session.receivedPdu = new Reader(Buffer.from(v.responseHex, 'hex')); return v.sendResult;
    }, checkResponse() { checkCalls++; return v.checkResult; } };
    try { const reply = await new Service(session).getCpuCultureInfo(); result = reply.result; output = culture(reply.cultureInfo); }
    catch (error) { failure = error; }
    assert.deepEqual({ requestHex, checkCalls, result, output, errorType: failure?.name ?? null, message: failure?.message?.replaceAll('\r\n', '\n') ?? null },
      { requestHex: v.requestHex, checkCalls: v.checkCalls, result: v.result, output: v.output, errorType: v.errorType, message: v.message?.replaceAll('\r\n', '\n') ?? null }, v.mode);
  }
});

test('online capability session reads retain C# GetVariable wire validation and fresh result copies', async () => {
  const cases = vectors.filter(v => v.kind === 'capabilitiesWire'); assert.equal(cases.length, 9);
  for (const v of cases) {
    const session = new NativeProtocolSession(); session.setSessionIds(1, 0); const calls = [];
    session.sendFunctionAndWait = async request => {
      const writer = new Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex'));
      if (v.responseHex !== null) session.receivedPdu = new Reader(Buffer.from(v.responseHex, 'hex')); return v.sendResult;
    };
    let result = null, first = null, second = null, failure;
    try { ({ result, capabilities: first } = await session.getOnlineCapabilities()); ({ capabilities: second } = await session.getOnlineCapabilities()); }
    catch (error) { failure = error; }
    assert.deepEqual({ result, output: first?.toString('hex') ?? null, sameRepeatedReference: first !== null && first === second,
      calls, errorType: failure?.name ?? null, message: failure?.message?.replaceAll('\r\n', '\n') ?? null },
      { result: v.result, output: v.output, sameRepeatedReference: v.sameRepeatedReference, calls: v.calls, errorType: v.errorType, message: v.message?.replaceAll('\r\n', '\n') ?? null }, v.mode);
  }
});

test('public capability reads retain C# shared null fallback and provided buffer identity across calls and clients', async () => {
  const cases = vectors.filter(v => v.kind === 'capabilitiesOwnership'); assert.equal(cases.length, 3);
  for (const v of cases) {
    const provided = v.mode === 'null' ? null : v.mode === 'empty' ? Buffer.alloc(0) : Buffer.from([1, 2, 255]);
    function build() {
      const client = new S7CommPlusClient(Object.assign(new S7CommPlusClientOptions(), { address: 'plc' }));
      client.protocolSession.connect = async (_transport, _options, _signal, beforeAttempt) => {
        beforeAttempt?.(); const wire = client.protocolSession.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
          remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 }); Object.defineProperty(wire, 'isConnected', { value: true });
      };
      client.protocolSession.getOnlineCapabilities = async () => ({ result: 0, capabilities: provided });
      client.protocolSession.tryDisconnect = async () => 0; return client;
    }
    const client = build(), other = build();
    try {
      const first = await client.getOnlineCapabilitiesAsync(), second = await client.getOnlineCapabilitiesAsync(), third = await other.getOnlineCapabilitiesAsync();
      assert.deepEqual({ output: first.toString('hex'), sameRepeatedReference: first === second, crossClientReference: first === third, sameProvidedReference: first === provided },
        { output: v.output, sameRepeatedReference: v.sameRepeatedReference, crossClientReference: v.crossClientReference, sameProvidedReference: v.sameProvidedReference }, v.mode);
    } finally { await client.disposeAsync(); await other.disposeAsync(); }
  }
});

test('resource refresh retains C# connection checks, batch request bytes, partial updates and snapshot identity', async () => {
  const cases = vectors.filter(v => v.kind === 'resourceWire'); assert.equal(cases.length, 198);
  for (const v of cases) {
    const label = `${v.connected}/${v.sessionId}/${v.limit}/${v.mode}`, session = new NativeProtocolSession();
    session.setSessionIds(v.sessionId, 0); const snapshot = session.communicationResources; snapshot.tagsPerReadRequestMax = v.limit;
    const wire = session.createTransport({ address: 'plc', port: 102, localTsap: 0x600,
      remoteTsap: Buffer.from('SIMATIC-ROOT-HMI'), connectTimeout: 1000 }); Object.defineProperty(wire, 'isConnected', { value: v.connected });
    const requests = []; let index = 0;
    wire.send = async payload => {
      requests.push(payload.toString('hex')); const reply = v.replies[index++]; assert.notEqual(reply, undefined, label);
      if (reply === null) throw new S7CommPlusException('Send', 'plc:102', S7Consts.errTCPDataSend, true, 'Send failed');
      session.dispatchReceivedPdu(Buffer.from(reply, 'hex'));
    };
    let result = null, output = null, failure;
    try { ({ result, resources: output } = await session.getCommunicationResources()); } catch (error) { failure = error; }
    assert.deepEqual({ requests, result, sameReference: snapshot === output, output: output === null ? null : { ...output },
      diagnostic: output?.toString().replaceAll('\r\n', '\n') ?? null, errorType: failure?.name ?? null, message: failure?.message?.replaceAll('\r\n', '\n') ?? null },
      { requests: v.requests, result: v.result, sameReference: v.sameReference, output: v.output,
        diagnostic: v.diagnostic, errorType: v.errorType, message: v.message?.replaceAll('\r\n', '\n') ?? null }, label);
    assert.equal(index, v.replies.length, label); session.closeTransport(50);
  }
});
