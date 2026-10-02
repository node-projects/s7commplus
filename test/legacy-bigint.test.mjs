import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BigIntOperations, BigIntAddition, BigIntSubtraction, BigIntMultiplication, BigIntSquare } from '../dist/internal/legacy-bigint.js';
test('legacy big-integer preparation and rotations match C# with carries and overlapping buffers', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyBigInt');
  assert.equal(vectors.length, 258);
  for (const v of vectors) {
    const source = Buffer.from(Array.from({ length: 28 }, (_, i) => v.seed === 256 ? 0 : v.seed === 257 ? 255 : v.seed + i * 17));
    const prepared = Buffer.alloc(24, 0xa5), finalized = Buffer.alloc(28, 0xa5);
    BigIntOperations.prepare(prepared, source); BigIntOperations.finalize(finalized, prepared.subarray(0, 20));
    const combined = Buffer.from(source), right = Buffer.from(source), left = Buffer.from(source);
    BigIntOperations.prepareFinalize(combined); BigIntOperations.rotateRight30(right); BigIntOperations.rotateLeft31(left);
    for (const [key, result] of Object.entries({ prepared, finalized, combined, right, left })) assert.equal(result.toString('hex'), v[key], `${key} ${v.seed}`);
    const inPlace = Buffer.from(source); BigIntOperations.prepare(inPlace, inPlace);
    assert.deepEqual(inPlace.subarray(0, 20), prepared.subarray(0, 20));
    const other = Buffer.from(source).reverse();
    for (const [name, operation] of [['added', BigIntAddition], ['subtracted', BigIntSubtraction], ['multiplied', BigIntMultiplication], ['squared', BigIntSquare]]) {
      const output = Buffer.alloc(24); operation.execute(output, source, other);
      assert.equal(output.toString('hex'), v[name], `${name} ${v.seed}`);
      const overlapping = Buffer.from(source); operation.execute(overlapping, overlapping, other);
      assert.deepEqual(overlapping.subarray(0, 24), output);
    }
  }
});
