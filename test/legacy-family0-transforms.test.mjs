import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LutGenerator, ChecksumTransform, PreSeedTransform, KeyDerivationTransform, Transform13, Transform12 } from '../dist/internal/legacy-family0-transforms.js';
import { Monolith1, Monolith2, Monolith3, Monolith4, Monolith5, Monolith6, Monolith7, Monolith8, Monolith11 } from '../dist/internal/legacy-monoliths/index.js';
import { Transform7 } from '../dist/internal/legacy-transform7.js';
import { Transform7Data } from '../dist/internal/legacy-monoliths/transform7-data.js';
import { SeedTransform } from '../dist/internal/legacy-seed-transform.js';
test('complete encrypted real-PLC seed matches C# with deterministic oracle randomness', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacySeedTransform');
  assert.equal(vectors.length, 2);
  for (const v of vectors) {
    const input = Buffer.from(Array.from({ length: 24 }, (_, i) => v.seed + i));
    const preSeed = Buffer.alloc(60), destination = Buffer.alloc(64, 0xa5);
    PreSeedTransform.execute(preSeed, input);
    let index = 0;
    SeedTransform.execute(destination, Transform7Data.data.subarray(0xd8), preSeed, buffer => buffer.fill(v.seed + ((index++) % 2)));
    assert.equal(destination.toString('hex'), v.destination);
  }
});
test('complete real-PLC seed transform matches C# orchestration and normalization', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyTransform7');
  assert.equal(vectors.length, 4);
  for (const v of vectors) {
    const prng1 = Buffer.from(Array.from({ length: 20 }, (_, i) => v.seed + i * 7));
    const prng2 = Buffer.from(Array.from({ length: 20 }, (_, i) => v.seed ^ i * 13));
    const destination = Buffer.alloc(76, 0xa5);
    Transform7.execute(destination, prng1, prng2, Transform7Data.data.subarray(0xd8));
    assert.equal(destination.toString('hex'), v.destination, `transform7 ${v.seed}`);
    for (let i = 0; i < v.iterations; i++) Monolith1.execute(destination, destination);
    assert.equal(destination.toString('hex'), v.normalized, `normalized ${v.seed}`);
    if (v.terminated) {
      const looped = Buffer.from(v.destination, 'hex'); Monolith1.loop(looped, looped);
      assert.deepEqual(looped, destination);
    }
  }
});
test('final seed loop preserves C# return values and source/destination mutation', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyMonolithLoop');
  assert.equal(vectors.length, 32);
  for (const v of vectors) {
    const source = Buffer.from(Array.from({ length: 76 }, (_, i) => v.seed * 17 + i * 7));
    const destination = Buffer.alloc(76, 0xa5), loopSource = Buffer.from(source), loopDestination = Buffer.alloc(76, 0xa5), inPlace = Buffer.from(source);
    assert.equal(Monolith1.execute(destination, source), v.result);
    for (let i = 0; i < v.iterations; i++) {
      if (i > 0) loopSource.set(loopDestination.subarray(0, 72));
      Monolith1.execute(loopDestination, loopSource); Monolith1.execute(inPlace, inPlace);
    }
    if (v.terminated) {
      const completed = Buffer.from(source); Monolith1.loop(completed, completed);
      assert.deepEqual(completed, inPlace);
    }
    for (const [name, value] of Object.entries({ destination, loopSource, loopDestination, inPlace })) assert.equal(value.toString('hex'), v[name], `${name}/${v.seed}`);
  }
});
test('remaining seed monoliths preserve C# output and in-place behavior', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacySeedMonolith');
  assert.equal(vectors.length, 128);
  for (const v of vectors) {
    const source = Buffer.from(Array.from({ length: 220 }, (_, i) => v.seed * 17 + i * 7));
    const destination = Buffer.alloc(149, 0xa5).subarray(1), inPlace = Buffer.from(source);
    const monolith = { 2: Monolith2, 3: Monolith3, 4: Monolith4, 5: Monolith5, 6: Monolith6, 7: Monolith7, 8: Monolith8, 11: Monolith11 }[v.number];
    monolith.execute(destination, source); monolith.execute(inPlace, inPlace);
    assert.equal(destination.toString('hex'), v.destination, `${v.number}/${v.seed}`);
    assert.equal(inPlace.toString('hex'), v.inPlace, `in place ${v.number}/${v.seed}`);
    if (v.number >= 3 && v.number <= 7) {
      const inputSizes = { 3: [72, 72, 24], 4: [72, 72], 5: [72, 72, 72], 6: [72, 72, 72], 7: [24, 72] }[v.number];
      const outputSizes = { 3: [72, 72], 4: [72], 5: [24, 24], 6: [72, 72], 7: [72, 72] }[v.number];
      let offset = 0;
      const inputs = inputSizes.map(size => { const input = source.subarray(offset, offset + size); offset += size; return input; });
      const outputs = outputSizes.map(size => Buffer.alloc(size));
      monolith.withCopy(...outputs, ...inputs);
      assert.deepEqual(Buffer.concat(outputs), destination.subarray(0, outputSizes.reduce((a, b) => a + b, 0)));
    }
  }
});
test('table-driven real-PLC transform matches the C# seed operation ranges', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyTransform12');
  assert.equal(vectors.length, 4);
  for (const v of vectors) {
    const initial = Buffer.from(Array.from({ length: Transform12.contextSize + 4 }, (_, i) => v.seed + i * 17));
    const context = Buffer.from(initial);
    for (const [index, count] of v.ranges) Transform12.execute(context, index, count);
    assert.equal(context.toString('hex'), v.context, `full ${v.seed}`);
    const split = Buffer.from(initial);
    for (const [index, count] of v.ranges) {
      const half = Math.floor(count / 2);
      Transform12.execute(split, index, half); Transform12.execute(split, index + half, count - half);
    }
    assert.deepEqual(split, context);
  }
  Transform12.execute(Buffer.alloc(0), 0, 0);
  assert.throws(() => Transform12.execute(Buffer.alloc(0), 0, 1), RangeError);
});
test('real-PLC pre-seed and key derivation preserve the C# monolith algorithms', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyFamily0KeyDerivation');
  assert.equal(vectors.length, 16);
  for (const v of vectors) {
    const source = Buffer.from(Array.from({ length: 24 }, (_, i) => v.seed * 17 + i * 7));
    const preSeed = Buffer.alloc(65, 0xa5).subarray(1), derived = Buffer.alloc(53, 0xa5).subarray(1);
    PreSeedTransform.execute(preSeed, source); KeyDerivationTransform.execute(derived, preSeed);
    assert.equal(preSeed.toString('hex'), v.preSeed, `pre-seed ${v.seed}`);
    assert.equal(derived.toString('hex'), v.derived, `derived ${v.seed}`);
    const transformed = Buffer.alloc(64, 0xa5); Transform13.execute(transformed, preSeed);
    assert.equal(transformed.toString('hex'), v.transformed, `transform13 ${v.seed}`);
  }
});
test('real-PLC lookup and checksum transforms match C# including output tails and unaligned views', () => {
  const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'legacyFamily0Checksum');
  assert.equal(vectors.length, 32);
  for (const v of vectors) {
    const source = Buffer.from(Array.from({ length: 16 }, (_, i) => v.seed * 17 + i * 7));
    const key = Buffer.from(Array.from({ length: 16 }, (_, i) => v.seed ^ i * 23));
    const lookup = Buffer.alloc(4101, 0xa5).subarray(1), checksum = Buffer.alloc(21, 0xa5).subarray(1);
    LutGenerator.execute(lookup, source); ChecksumTransform.execute(checksum, key, lookup);
    assert.equal(lookup.toString('hex'), v.lookup, `lookup ${v.seed}`);
    assert.equal(checksum.toString('hex'), v.checksum, `checksum ${v.seed}`);
    const inPlace = Buffer.from(key); ChecksumTransform.execute(inPlace, inPlace, lookup);
    assert.deepEqual(inPlace, checksum.subarray(0, 16));
  }
  assert.throws(() => LutGenerator.execute(Buffer.alloc(4095), Buffer.alloc(16)), RangeError);
  assert.throws(() => ChecksumTransform.execute(Buffer.alloc(16), Buffer.alloc(16), Buffer.alloc(4095)), RangeError);
});
