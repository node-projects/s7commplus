import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HarpoSeedUtilities as Seed } from '../dist/internal/legacy-seed-utilities.js';
import { SeedConsts } from '../dist/internal/legacy-seed-constants.js';
test('PLCSIM scalar multiplication and complete encrypted seed match C#', () => {
  const all = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
  const scalars = all.filter(v => v.kind === 'legacySeedScalar'); assert.equal(scalars.length, 6);
  for (const v of scalars) {
    const scalar = Buffer.from(Array.from({ length: 32 }, (_, i) => v.seed < 3 ? 0 : v.seed + i * 13));
    if (v.seed < 3) scalar[0] = v.seed;
    const destination = Buffer.alloc(80, 0xa5); Seed.seedFunction2(destination, SeedConsts.seed1, scalar, 4);
    assert.equal(destination.toString('hex'), v.destination, `scalar/${v.seed}`);
  }
  const seeds = all.filter(v => v.kind === 'legacyPlcSimSeed'); assert.equal(seeds.length, 2);
  const publicKey = Buffer.concat([Buffer.from(SeedConsts.seed1.subarray(0, 32)).reverse(), Buffer.from(SeedConsts.seed1.subarray(32, 64)).reverse()]);
  for (const v of seeds) {
    const key = Buffer.from(Array.from({ length: 16 }, (_, i) => v.seed + i));
    const destination = Buffer.alloc(104, 0xa5);
    Seed.generateEncryptedSeed(destination, publicKey, key, buffer => buffer.fill(v.seed));
    assert.equal(destination.toString('hex'), v.destination, `seed/${v.seed}`);
  }
});
test('PLCSIM inversion, curve doubling and normalization match C#', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacySeedCurve');
  assert.equal(vectors.length, 32);
  for (const v of vectors) {
    const a = Buffer.from(Array.from({ length: 32 }, (_, i) => v.seed + i * 7));
    const b = Buffer.from(Array.from({ length: 32 }, (_, i) => v.seed ^ i * 13));
    const c = Buffer.alloc(32); c[0] = v.seed;
    const inverted = Buffer.alloc(32); Seed.pubKeyOp17(inverted, SeedConsts.mask4, c, SeedConsts.mask);
    Seed.seedFunction3(a, b, c, a, b, c, Buffer.alloc(128));
    const normalized = Buffer.alloc(80, 0xa5); Seed.seedFunction5(normalized, a, b, c);
    for (const [name, result] of Object.entries({ inverted, a, b, c, normalized })) assert.equal(result.toString('hex'), v[name], `${name}/${v.seed}`);
  }
});
test('PLCSIM modular multiplication, square and reduction match C#', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacySeedProduct');
  assert.equal(vectors.length, 258);
  for (const v of vectors) {
    const left = Buffer.from(Array.from({ length: 64 }, (_, i) => v.seed === 256 ? 0 : v.seed === 257 ? 255 : v.seed + i * 17));
    const right = Buffer.from(Array.from({ length: 64 }, (_, i) => 255 - v.seed - i * 7));
    const product = Buffer.from(left), square = Buffer.from(left), reduced = Buffer.from(left);
    Seed.pubKeyOp12(product, product, right); Seed.pubKeyOp4(square, square); Seed.pubKeyOp6(reduced, left);
    for (const [name, result] of Object.entries({ product, square, reduced })) assert.equal(result.toString('hex'), v[name], `${name}/${v.seed}`);
  }
});
test('PLCSIM row preparation preserves flags and checks both coordinate halves', () => {
  const first = Buffer.from(Array.from({ length: 32 }, (_, i) => i)), second = Buffer.from(first).reverse();
  const destination = Buffer.alloc(72, 0xa5);
  assert.equal(Seed.omsReverseRows(destination, first, second, 1), 0);
  assert.deepEqual(destination.subarray(0, 32), second); assert.deepEqual(destination.subarray(32, 64), first);
  assert.equal(destination.readUInt32LE(64), 1); assert.equal(destination.readUInt32LE(68), 0xa5a5a5a5);
  assert.equal(Seed.omsReverseRows(destination, Buffer.alloc(32), Buffer.alloc(32)), 3);
  const before = Buffer.from(destination);
  assert.equal(Seed.omsReverseRows(destination, first, second, 2), 1); assert.deepEqual(destination, before);
  assert.equal(Seed.zeroCheck32(Buffer.alloc(32)), true);
  const last = Buffer.alloc(64); last[63] = 1;
  assert.equal(Seed.zeroCheck32(last), true); assert.equal(Seed.zeroCheck64(last), false);
  assert.throws(() => Seed.zeroCheck64(Buffer.alloc(63)), RangeError);
});
test('PLCSIM seed arithmetic matches C# carries, borrows, comparison and shifts', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacySeedArithmetic');
  assert.equal(vectors.length, 258);
  for (const v of vectors) {
    const left = Buffer.from(Array.from({ length: 64 }, (_, i) => v.seed === 256 ? 0 : v.seed === 257 ? 255 : v.seed + i * 17));
    const right = Buffer.from(Array.from({ length: 64 }, (_, i) => 255 - v.seed - i * 7));
    const sum = Buffer.from(left), difference = Buffer.from(left), shifted = Buffer.from(left);
    assert.equal(Seed.pubKeyOp8(sum, sum, right), v.carry);
    assert.equal(Seed.pubKeyOp9(difference, difference, right, 3), v.borrow);
    assert.equal(Seed.seedMaskSub2(left, right, 4), v.comparison);
    Seed.pubKeyOp19(shifted, BigInt(v.seed & 1));
    for (const [name, value] of Object.entries({ sum, difference, shifted })) assert.equal(value.toString('hex'), v[name], `${name}/${v.seed}`);
    const modSum = Buffer.from(left), modDifference = Buffer.from(left);
    Seed.pubKeyOp16(modSum, modSum, right); Seed.pubKeyOp15(modDifference, modDifference, right);
    assert.equal(modSum.toString('hex'), v.modSum); assert.equal(modDifference.toString('hex'), v.modDifference);
    const output = BigUint64Array.from(Array.from({ length: 4 }, (_, i) => left.readBigUInt64LE(i * 8)));
    const data = BigUint64Array.from(Array.from({ length: 4 }, (_, i) => right.readBigUInt64LE(i * 8)));
    assert.equal(Seed.pubKeyOp5(output, left.readBigUInt64LE(), data, 0xffffffffffffffffn, 4).toString(), v.mulCarry);
    assert.deepEqual(Array.from(output, x => x.toString()), v.multiplied);
  }
});
