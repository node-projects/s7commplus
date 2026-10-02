import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusSymbolCrc as Crc, SymbolCrcPathSegment as Segment, Softdatatype } from '../dist/index.js';

const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'))
  .filter(vector => ['symbolCrc', 'arrayCrc', 'pathCrc'].includes(vector.kind));
test(`symbol CRCs match C# for every soft datatype and nested paths (${vectors.length} vectors)`, () => {
  // C# selects uint constants and excludes the public Types dictionary.
  const datatypeCount = Object.values(Softdatatype).filter(value => typeof value === 'number').length;
  assert.ok(vectors.length >= datatypeCount * 24 + 100);
  for (const vector of vectors) {
    const actual = vector.kind === 'symbolCrc' ? Crc.computeItemCrc(vector.name, vector.type)
      : vector.kind === 'arrayCrc' ? Crc.computeArrayItemCrc(vector.name, vector.type, vector.lowerBound)
      : Crc.computeFromSegments(vector.segments.map(segment => segment.isArray
        ? Segment.array(segment.name, segment.type, segment.lowerBound)
        : Segment.member(segment.name, segment.type)));
    assert.equal(actual, vector.expected, JSON.stringify(vector));
  }
});
test('known PLC CRCs and null paths', () => {
  assert.equal(Crc.computeItemCrc('Test2', Softdatatype.S7COMMP_SOFTDATATYPE_DINT), 0x4ca70840);
  assert.equal(Crc.computeItemCrc('flag', Softdatatype.S7COMMP_SOFTDATATYPE_BOOL), 0xfc8ba389);
  assert.equal(Crc.computeFromSegments(null), 0);
  assert.equal(Crc.computeFromSegments([]), 0);
  assert.equal(Crc.computeItemCrc(null, 1), Crc.computeItemCrc('', 1));
});
