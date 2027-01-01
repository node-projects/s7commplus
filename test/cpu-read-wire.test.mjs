import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Reader, Writer, S7CommPlusMetadataService as Service } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const number = value => value === null || Number.isFinite(value) ? value : String(value);
function normalize(method, output) {
  if (output === null) return null;
  if (method === 'state') return { rawOperatingState: output.rawOperatingState, operatingState: output.operatingState,
    rawStateSwitch: output.rawStateSwitch, stateSwitch: output.stateSwitch, isRun: output.isRun, isStop: output.isStop };
  if (method === 'cycle') return Object.fromEntries(Object.entries(output).map(([key, value]) => [key, number(value)]));
  return { areas: output.areas.map(area => ({ key: area.key, name: area.name, totalBytes: String(area.totalBytes),
    usedBytes: String(area.usedBytes), freeBytes: String(area.freeBytes), usedPercent: number(area.usedPercent), freePercent: number(area.freePercent) })) };
}

for (const method of ['state', 'cycle', 'memory']) {
  test(`CPU ${method} service matches C# serialized requests, numeric types, fallbacks and failure ownership`, async () => {
    const cases = vectors.filter(v => v.kind === 'cpuReadWire' && v.method === method);
    assert.equal(cases.length, { state: 270, cycle: 277, memory: 556 }[method]);
    for (const v of cases) {
      const label = `${method}/${v.mode}/${v.slot}/${v.valueName}`;
      const calls = [], requests = []; let index = 0;
      const session = { sessionId: 1, checkResponse: () => 0, receivedPdu: new Reader(Buffer.alloc(0)), async sendFunctionAndWait(request) {
        const writer = new Writer(); request.serialize(writer); calls.push('send:' + writer.build().toString('hex'));
        requests.push({ objectId: request.inObjectId, address: request.address });
        const reply = v.replies[index++]; assert.ok(reply, label);
        if (reply.hex !== null) session.receivedPdu = new Reader(Buffer.from(reply.hex, 'hex'));
        return reply.result;
      } };
      const service = new Service(session); let result = null, output = null, failure;
      try {
        const reply = method === 'state' ? await service.getCpuState() : method === 'cycle' ? await service.getCpuCycleTime() : await service.getCpuMemoryUsage();
        result = reply.result; output = normalize(method, method === 'state' ? reply.cpuState : method === 'cycle' ? reply.cycleTime : reply.memoryUsage);
      } catch (error) { failure = error; }
      assert.deepEqual({ result, output, errorType: failure?.name ?? null, message: failure?.message ?? null, requests, calls },
        { result: v.result, output: v.output, errorType: v.errorType, message: v.message, requests: v.requests, calls: v.calls }, label);
      assert.equal(index, v.replies.length, label);
    }
  });
}
