import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getEventListeners } from 'node:events';
import { RuntimeCompatibility as R } from '../dist/index.js';
const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind.startsWith('runtime'));
test('RuntimeCompatibility strings, crypto destination ownership and deferred chunks match C#', () => {
  assert.equal(cases.length, 40);
  for (const v of cases) {
    if (v.kind === 'runtimeReplace') assert.equal(R.replaceOrdinalIgnoreCase(v.value, v.oldValue, v.replacement), v.result);
    if (v.kind === 'runtimeReplaceUtf16') {
      const result = R.replaceOrdinalIgnoreCase(String.fromCharCode(...v.value), String.fromCharCode(...v.oldValue), '!');
      assert.deepEqual(Array.from({ length: result.length }, (_, i) => result.charCodeAt(i)), v.result);
    }
    if (v.kind === 'runtimeHex') { let hex = null; try { hex = R.toHexString(R.fromHexString(v.value)); } catch {} assert.equal(hex, v.hex, v.value); }
    if (v.kind === 'runtimeSplit') assert.deepEqual(R.splitAndTrim(v.value, ','), v.result);
    if (v.kind === 'runtimeCrypto') {
      const bytes = Buffer.from(Array.from({ length: v.size }, (_, i) => i)), destination = Buffer.alloc(v.size, 0xcc); let rejected = false;
      try { R.hmacSha256(Buffer.from([1, 2, 3]), bytes, destination); } catch { rejected = true; }
      assert.equal(R.toHexString(R.sha256(bytes)), v.hash); assert.equal(rejected, v.rejected); assert.equal(R.toHexString(destination), v.destination);
    }
    if (v.kind === 'runtimeChunk') { let chunks = null; try { chunks = [...R.chunk([0, 1, 2, 3, 4, 5, 6], v.size)]; } catch {} assert.deepEqual(chunks, v.chunks); }
  }
  assert.throws(() => R.replaceOrdinalIgnoreCase('a', '', 'b'));
  const invalid = R.chunk(null, 1); assert.throws(() => invalid.next());
  const first = R.unixEpoch; first.setTime(5); assert.equal(R.unixEpoch.getTime(), 0);
  assert.ok(R.tickCount64 >= 0n); const random = Buffer.alloc(32); R.fillRandom(random.subarray(4, 28)); assert.equal(random[0], 0); assert.equal(random[31], 0); assert.ok(random.subarray(4, 28).some(x => x !== 0));
});
test('RuntimeCompatibility waits preserve completed-task precedence and clean cancellation listeners', async () => {
  for (const v of cases.filter(v => v.kind === 'runtimeWait')) {
    const controller = new AbortController(); if (v.canceled) controller.abort();
    const task = v.completed ? Promise.resolve(42) : new Promise(() => {}); let result;
    try { result = String(await R.waitAsync(task, 0, controller.signal)); } catch (error) { result = error.name === 'AbortError' ? 'abort' : error.name === 'TimeoutError' ? 'timeout' : error.name; }
    assert.equal(result, v.result); assert.equal(getEventListeners(controller.signal, 'abort').length, 0);
  }
  const controller = new AbortController(); let resolve;
  const task = new Promise(done => { resolve = done; }), reason = new Error('cancel');
  const wait = R.waitAsync(task, controller.signal); controller.abort(reason); await assert.rejects(wait, error => error === reason);
  resolve(7); assert.equal(await task, 7); assert.equal(getEventListeners(controller.signal, 'abort').length, 0);
});
