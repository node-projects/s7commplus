import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusProtocolRequests } from '../dist/internal/protocol-requests.js';
import { NativeProtocolSession } from '../dist/internal/native-protocol-session.js';
import { S7CommPlusAlarmBrowseService } from '../dist/services/alarm-browse-service.js';
import { ValueInt, Writer, Reader, CreateObjectRequest, S7Consts } from '../dist/index.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));

test('native attribute/explore methods preserve C# request bytes and response policies', async () => {
  for (const vector of vectors.filter(v => v.kind === 'protocolRequests' && ['explore', 'getVariable', 'getVarSubstreamed'].includes(v.operation))) {
    const session = new NativeProtocolSession({ sessionId: 0x12345678, readTimeout: 100, disconnect() {} });
    session.sendFunctionAndWait = async request => {
      const writer = new Writer(); request.serialize(writer);
      assert.equal(writer.build().toString('hex'), vector.Hex); return vector.sendResult;
    };
    const output = vector.operation === 'explore' ? await session.explore(123, [1, 255], 2, 1)
      : await session[vector.operation](123, 456);
    assert.equal(output.result, vector.result);
  }
  for (const vector of vectors.filter(v => v.kind === 'getVariableResponse' && v.input !== 'set')) {
    const session = new NativeProtocolSession({ sessionId: 1, readTimeout: 100, disconnect() {} });
    session.sendFunctionAndWait = async () => { session.receivedPdu = new Reader(Buffer.from(vector.hex, 'hex')); return 0; };
    let checks = 0;
    session.checkResponse = () => { checks++; return 0; };
    const output = await (vector.input === 'streamed' ? session.getVarSubstreamed(1, 2) : session.getVariable(1, 2));
    const invalid = BigInt(vector.code) !== 0n || vector.expected === null;
    assert.equal(checks, vector.input === 'streamed' ? 1 : 0);
    assert.equal(output.result, invalid ? vector.input === 'streamed' ? S7Consts.errCliFunctionRefused : 0x30008 : 0);
    assert.equal(output.value?.getValue() ?? null, invalid ? null : vector.expected);
  }
  for (const vector of vectors.filter(v => v.kind === 'exploreResponse' && v.integrity)) {
    const session = new NativeProtocolSession({ sessionId: 1, readTimeout: 100, disconnect() {} });
    session.sendFunctionAndWait = async request => {
      session.receivedPdu = new Reader(Buffer.from(vector.hex, 'hex'));
      request.sequenceNumber = session.receivedPdu.buffer.readUInt16BE(8); return 0;
    };
    const output = await session.explore(123, null);
    assert.equal(output.result, S7Consts.errCliFunctionRefused); assert.equal(output.response.returnValue, 128n);
    assert.equal(output.response.objects.length, vector.count);
  }
});

test('request service matches C# request bytes, send routing, invalid parameters and transport errors', async () => {
  const cases = vectors.filter(v => v.kind === 'protocolRequests'); assert.equal(cases.length, 22);
  for (const v of cases) {
    let route = 'none', hex = '', subscription = 0, timeout = 0;
    const capture = (request, mode) => { route = mode; const writer = new Writer(); request.serialize(writer); hex = writer.build().toString('hex'); return Promise.resolve(v.sendResult); };
    const session = {
      sessionId: 0x12345678,
      sendFunction: r => capture(r, 'send'), sendFunctionAndWait: r => capture(r, 'wait'),
      get receivedPdu() { assert.fail('Failed send read a PDU'); },
      checkResponse() { assert.fail('Failed send checked a response'); },
      async waitForNotification(id, ms) { route = 'notification'; subscription = id; timeout = ms; return { result: v.sendResult, notification: null }; },
    };
    const requests = new S7CommPlusProtocolRequests(session);
    const operations = {
      activeAlarms: () => new S7CommPlusAlarmBrowseService(session).getActiveAlarms(1031),
      explore: () => requests.explore(123, [1, 255], 2, 1),
      getVariable: () => requests.getVariable(123, 456), getVarSubstreamed: () => requests.getVarSubstreamed(123, 456),
      setVariable: () => requests.setVariable(123, 456, new ValueInt(-17)), setCredit: () => requests.setSubscriptionCreditLimit(123, -1),
      setMulti: () => requests.setMultiVariablesRaw(123, [1, 255], [new ValueInt(-17)]),
      invalidVariable: () => requests.setVariable(0, 456, new ValueInt(-17)), invalidCredit: () => requests.setSubscriptionCreditLimit(0, -1),
      invalidMulti: () => requests.setMultiVariablesRaw(123, [1], []), notification: () => requests.waitNotification(123, 456),
    };
    const output = await operations[v.operation]();
    assert.equal(typeof output === 'number' ? output : output.result, v.result);
    assert.deepEqual({ route, hex, subscription, timeout }, { route: v.Route, hex: v.Hex, subscription: v.Subscription, timeout: v.Timeout });
  }
});

test('request service consumes C# variable replies and preserves per-operation return checks', async () => {
  const cases = vectors.filter(v => v.kind === 'getVariableResponse' && v.input !== 'set'); assert.ok(cases.length > 10);
  for (const v of cases) {
    const requests = new S7CommPlusProtocolRequests({ sessionId: 1, sendFunctionAndWait: async () => 0,
      get receivedPdu() { return new Reader(Buffer.from(v.hex, 'hex')); }, checkResponse() { assert.equal(v.input, 'streamed'); return 19; } });
    const result = await (v.input === 'streamed' ? requests.getVarSubstreamed(1, 2) : requests.getVariable(1, 2));
    if (v.input === 'streamed') { assert.deepEqual(result, { result: 19, value: null }); continue; }
    const invalid = BigInt(v.code) !== 0n || v.expected === null;
    assert.equal(result.result, invalid ? 0x30008 : 0); assert.equal(result.value?.getValue() ?? null, invalid ? null : v.expected);
  }
});

test('request service rejects wrong reply opcode and normalizes missing notifications', async () => {
  const session = { sessionId: 1, sendFunctionAndWait: async () => 0,
    get receivedPdu() { return new Reader(Buffer.from([2, 0])); },
    checkResponse: (request, response) => { assert.equal(response, null); return 99; },
    async waitForNotification(id, timeout) { assert.equal(id, 0); assert.equal(timeout, 12); return { result: 0, notification: null }; } };
  const requests = new S7CommPlusProtocolRequests(session);
  assert.equal((await requests.getVariable(1, 2)).result, 0x30008);
  assert.equal((await requests.getVarSubstreamed(1, 2)).result, 0x30008);
  assert.equal((await requests.createObject(new CreateObjectRequest(2))).result, 0x30000);
  assert.equal((await requests.explore(1, null)).result, 99);
  assert.equal(await requests.setMultiVariablesRaw(1, [], [new ValueInt(1)]), 0x30000);
  assert.equal((await requests.waitNotification(12)).result, 0x30000);
});

test('request service routes successful explore/create/batch replies through the C# checks', async () => {
  const cases = vectors.filter(v => (v.kind === 'exploreResponse' && v.integrity) || v.kind === 'createObjectResponse' || (v.kind === 'multiResponse' && v.input === 'SetMultiVariablesResponse'));
  assert.ok(cases.length > 5);
  for (const v of cases) {
    let checks = 0, sent;
    const requests = new S7CommPlusProtocolRequests({
      async sendFunctionAndWait(request) { sent = request; return 0; },
      get receivedPdu() { return new Reader(Buffer.from(v.hex, 'hex')); },
      checkResponse(request, response) { checks++; assert.equal(request, sent); assert.ok(response); return 19; },
    });
    if (v.kind === 'createObjectResponse') {
      const output = await requests.createObject(new CreateObjectRequest(2)); assert.equal(output.result, 0); assert.ok(output.response); assert.equal(checks, 0);
    } else if (v.kind === 'exploreResponse') {
      const output = await requests.explore(1, []); assert.equal(output.result, 19); assert.ok(output.response); assert.equal(checks, 1);
    } else {
      assert.equal(await requests.setMultiVariablesRaw(1, [], [new ValueInt(1)]), 19); assert.equal(checks, 1);
    }
  }
});

test('active-alarm browse reports function refusal on an empty PLC error response', async () => {
  const v = vectors.find(v => v.kind === 'exploreResponse' && v.integrity && v.count === 0); assert.ok(v);
  const service = new S7CommPlusAlarmBrowseService({ async sendFunctionAndWait() { return 0; },
    get receivedPdu() { return new Reader(Buffer.from(v.hex, 'hex')); }, checkResponse() { return 0; } });
  assert.deepEqual(await service.getActiveAlarms(1031), { result: S7Consts.errCliFunctionRefused, alarmList: [] });
});
