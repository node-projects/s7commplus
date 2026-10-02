import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Utils } from '../dist/index.js';

test('Utils matches C# hex layouts, byte readers, UTC ticks and malformed UTF-8', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const cases = vectors.filter(vector => vector.kind.startsWith('utils')); assert.equal(cases.length, 162);
  for (const vector of cases) {
    const bytes = vector.hex === undefined ? null : Buffer.from(vector.hex, 'hex');
    if (vector.kind === 'utilsHexDump') assert.equal(Utils.hexDump(bytes, vector.width).replaceAll('\r\n', '\n'), vector.result);
    else if (vector.kind === 'utilsTimestamp') assert.equal(Utils.dtFromValueTimestamp(BigInt(vector.value)), BigInt(vector.ticks));
    else if (vector.kind === 'utilsUtf8') assert.equal(Utils.getUtfString(bytes, 0, bytes.length), vector.result);
    else {
      const method = vector.name[0].toLowerCase() + vector.name.slice(1);
      // Use a nonzero view offset to verify readers do not read the backing buffer's prefix.
      const padded = Buffer.concat([Buffer.from([17, 18, 19]), bytes, Buffer.from([20])]);
      const expected = vector.name === 'GetFloat' ? Math.fround(Number(vector.result)) : Number(vector.result);
      assert.equal(Utils[method](padded.subarray(3, 3 + bytes.length), vector.pos), expected, vector.name);
    }
  }
  assert.equal(Utils.hexDump(null), '<null>');
  for (const method of ['getUInt8', 'getUInt16', 'getUInt16LE', 'getInt16', 'getUInt32', 'getUInt32LE', 'getInt32', 'getFloat', 'getDouble'])
    assert.throws(() => Utils[method](Buffer.alloc(0), 0), RangeError);
  assert.throws(() => Utils.getUtfString(Buffer.alloc(1), 0, 2), RangeError);
});
