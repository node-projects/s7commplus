import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as d from '../dist/index.js';
import { S7CommPlusProtocolBrowser } from '../dist/internal/protocol-browser.js';

test('live array address methods preserve C# parsing, mutation order and unchecked address arithmetic', () => {
  const vectors = JSON.parse(readFileSync(process.env.S7COMMPLUS_SYMBOL_HELPER_BEHAVIOR_VECTORS ?? new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'liveArrayAddress');
  assert.equal(vectors.length, 510);
  for (const v of vectors) {
    const Offset = v.multi ? (v.relation ? d.POffsetInfoTypeStructMDim : d.POffsetInfoTypeArrayMDim)
      : (v.relation ? d.POffsetInfoTypeStruct1Dim : d.POffsetInfoTypeArray1Dim);
    const offset = Object.assign(new Offset(), { arrayLowerBounds: v.lower, arrayElementCount: v.count,
      ...(v.multi ? { mdimArrayElementCount: [...v.counts], mdimArrayLowerBounds: [...v.lowers] } : {}) });
    const type = Object.assign(new d.PVartypeListElement(), { offsetInfoType: offset,
      softdatatype: v.boolean ? d.Softdatatype.S7COMMP_SOFTDATATYPE_BBOOL : d.Softdatatype.S7COMMP_SOFTDATATYPE_DINT });
    const info = Object.assign(new d.VarInfo(), { accessSequence: '8A0E0001.2' }), symbol = { text: v.symbol };
    const browser = new S7CommPlusProtocolBrowser({}, {});
    let error = null, diagnostic = null;
    try { browser[v.multi ? 'calcAccessSeqForMDimArray' : 'calcAccessSeqFor1DimArray'](symbol, type, info); }
    catch (e) { error = e.name; diagnostic = e.message.replaceAll('\r\n', '\n'); }
    const context = JSON.stringify({ multi: v.multi, relation: v.relation, symbol: v.symbol, lower: v.lower, count: v.count, counts: v.counts, boolean: v.boolean });
    assert.equal(error, v.error, context);
    assert.equal(diagnostic, v.diagnostic, context);
    assert.equal(symbol.text, v.remaining, context);
    assert.equal(info.accessSequence, v.accessSequence, context);
    assert.equal(info.containsIndexedArray, v.indexed, context);
    if (v.multi) { assert.deepEqual(offset.mdimArrayElementCount, v.counts); assert.deepEqual(offset.mdimArrayLowerBounds, v.lowers); }
  }
});
