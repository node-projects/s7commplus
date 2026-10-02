import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VarInfo, S7CommPlusArrayDimension, PVartypeListElement, POffsetInfoTypeArrayMDim, POffsetInfoTypeArray1Dim } from '../dist/index.js';
import { S7CommPlusProtocolSymbols as Symbols } from '../dist/internal/protocol-symbols.js';
import { S7CommPlusProtocolSession as Session } from '../dist/internal/s7commplus-protocol-session.js';
const vectors = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url)));
const className = tag => tag?.constructor.name.replace('Dtl', 'DTL') ?? null;
function variable(v) {
  return Object.assign(new VarInfo(), { name: 'DB.Values', accessSequence: '8A0E0001.F', softdatatype: v.datatype,
    arrayElementCount: v.multidimensional ? 10 : 5, arrayDimensions: v.multidimensional
      ? [new S7CommPlusArrayDimension(-2, 2), new S7CommPlusArrayDimension(5, 5)] : [new S7CommPlusArrayDimension(5, 5)] });
}
test('resolved aggregate tags match C# types, padding, relation selectors and CRC omission', () => {
  const cases = vectors.filter(v => v.kind === 'resolvedArray'); assert.equal(cases.length, 10);
  for (const Helper of [Symbols, Session]) for (const v of cases) {
    const tag = Helper.createResolvedPlcTag(variable(v));
    assert.equal(className(tag), v.className); assert.equal(tag.address.symbolCrc, v.crc);
    assert.deepEqual(tag.aggregateElements.map(e => ({ name: e.name, className: className(e), address: e.address.getAccessString(), crc: e.address.symbolCrc })), v.elements);
  }
});
test('indexed aggregate symbols match C# bounds, index syntax and physical addresses', () => {
  const cases = vectors.filter(v => v.kind === 'resolvedElement'); assert.equal(cases.length, 160);
  for (const Helper of [Symbols, Session]) for (const v of cases) {
    const { resolved, tag } = Helper.tryCreateResolvedPrimitiveArrayElement(variable(v), `DB.Values[${v.indices}]`, v.indices);
    assert.deepEqual({ resolved, className: className(tag), address: tag?.address.getAccessString() ?? null, crc: tag?.address.symbolCrc ?? null },
      { resolved: v.resolved, className: v.className, address: v.address, crc: v.crc }, JSON.stringify(v));
  }
});
test('type metadata and retained browse metadata produce the same C# aggregate element access IDs', () => {
  const cases = vectors.filter(v => v.kind === 'aggregateAccessIds'); assert.equal(cases.length, 10);
  for (const v of cases) {
    const type = Object.assign(new PVartypeListElement(), { softdatatype: v.datatype, offsetInfoType: v.multidimensional
      ? Object.assign(new POffsetInfoTypeArrayMDim(), { arrayElementCount: 10, mdimArrayElementCount: [5, 2, 0, 0, 0, 0] })
      : Object.assign(new POffsetInfoTypeArray1Dim(), { arrayElementCount: 5 }) });
    assert.equal(Symbols.isAggregatePrimitiveArray(type, ''), v.aggregate);
    assert.equal(Symbols.isAggregatePrimitiveArray(type, '[5]'), v.indexed);
    assert.deepEqual(Symbols.getAggregateArrayElementAccessIds(type), v.ids);
    assert.equal(Session.isAggregatePrimitiveArray(type, ''), v.aggregate);
    assert.equal(Session.isAggregatePrimitiveArray(type, '[5]'), v.indexed);
    assert.deepEqual(Session.getAggregateArrayElementAccessIds(type), v.ids);
    assert.deepEqual(Symbols.getAggregateArrayElementAccessIds(variable(v)), v.ids);
    const array = vectors.find(vector => vector.kind === 'resolvedArray' && vector.datatype === v.datatype && vector.multidimensional === v.multidimensional);
    for (let index = 0; index < v.ids.length; index++) {
      const expectedAddress = array.elements[index].address;
      assert.equal(Session.createAggregateArrayElementAddress('8A0E0001.F', v.ids[index], expectedAddress.endsWith('.1') && expectedAddress.split('.').length === 4).getAccessString(), expectedAddress);
    }
  }
});
