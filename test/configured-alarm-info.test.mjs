import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusConfiguredAlarmInfo } from '../dist/alarming/configured-alarm-info.js';
import { Reader } from '../dist/index.js';
test('configured alarm info matches C# syntax-driven lengths, LIDs and diagnostics', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'configuredAlarmInfo'); assert.equal(cases.length, 27);
  for (const v of cases) {
    const bytes = Buffer.from(v.hex, 'hex'), reader = new Reader(Buffer.concat([bytes, Buffer.from([42])]));
    const info = new S7CommPlusConfiguredAlarmInfo(); assert.equal(info.deserialize(reader), v.consumed); assert.equal(reader.u8(), 42);
    for (const name of ['Alid', 'AlarmDomain', 'MessageType', 'AlarmEnabled', 'HmiInfoLength', 'LidCount', 'Lids']) assert.deepEqual(info[name[0].toLowerCase() + name.slice(1)], v[name]);
    assert.equal(info.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    // Short-stream defaults, output and consumption are compared with the actual
    // C# method in implementation-batch.test.mjs; this decoder does not reject EOF.
  }
});
