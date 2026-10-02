import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as driver from '../dist/index.js';
const normalize = text => text.replaceAll('\r\n', '\n');
function encode(value) { const output = new driver.Writer(); value.serialize(output); return output.build().toString('hex'); }
function state(value) {
  const fields = {};
  for (const [name, item] of Object.entries(value)) {
    if (name === 'protocolVersion') continue;
    fields[name] = item instanceof driver.PValue ? encode(item)
      : item instanceof Map ? [...item].map(([key, entry]) => [key, entry instanceof driver.PValue ? encode(entry) : entry])
      : Array.isArray(item) ? item.map(obj => normalize(obj.toString()))
      : Buffer.isBuffer(item) ? item.toString('hex') : typeof item === 'bigint' ? item.toString() : item;
  }
  let diagnostic = null, diagnosticRejected = false;
  try { diagnostic = normalize(value.toString()); } catch { diagnosticRejected = true; }
  return { fields, diagnostic, diagnosticRejected, fatal: value instanceof driver.SystemEvent ? value.isFatalError() : null };
}

test('Notification and SystemEvent match C# short reads, reused state, alarm-list parsing and fatal detection', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'eventDecode');
  assert.ok(cases.length > 2000);
  for (const vector of cases) {
    let value = vector.fromPdu ? null : new driver[vector.name](vector.name === 'Notification' ? 2 : 0xfe);
    if (vector.reuse) value.deserialize(new driver.Reader(Buffer.from(vector.seedHex, 'hex')));
    const reader = new driver.Reader(Buffer.from(vector.hex, 'hex'));
    const description = `${vector.name}/${vector.fromPdu}/${vector.reuse}/${vector.hex}`;
    const decode = () => {
      if (vector.fromPdu) value = driver[vector.name].deserializeFromPdu(reader);
      else return value.deserialize(reader);
    };
    if (vector.rejected) {
      if (vector.message !== null) assert.throws(decode, error => error.message === vector.message, description);
      else assert.throws(decode, description);
    } else assert.equal(decode() ?? null, vector.consumed, description);
    assert.equal(reader.offset, vector.position, description);
    assert.deepEqual(value === null ? null : state(value), vector.expected, description);
  }
});
