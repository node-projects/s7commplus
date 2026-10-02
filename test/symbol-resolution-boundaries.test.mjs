import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VarInfo, PVartypeListElement, POffsetInfoTypeStd, POffsetInfoTypeArray1Dim, POffsetInfoTypeArrayMDim, S7CommPlusArrayDimension, Softdatatype } from '../dist/index.js';
import { S7CommPlusProtocolSymbols as Symbols } from '../dist/internal/protocol-symbols.js';
import { S7CommPlusProtocolSession as Session } from '../dist/internal/s7commplus-protocol-session.js';

const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url), 'utf8'))
  .filter(vector => vector.kind === 'symbolBoundary');
const snapshot = tag => tag === null ? null : {
  className: tag.constructor.name.replace('Dtl', 'DTL'), name: tag.name,
  address: tag.address.getAccessString(), crc: tag.address.symbolCrc,
};

test('canonical session and symbol helper match C# validation, numeric grammar, missing metadata and overflow boundaries', () => {
  assert.ok(cases.length > 120, 'Generate the current C# boundary oracle');
  for (const Helper of [Symbols, Session]) for (const vector of cases) {
    const input = vector.input;
    const run = () => {
      if (vector.operation === 'resolved') return snapshot(Helper.createResolvedPlcTag(Object.assign(new VarInfo(), {
        name: input.name, accessSequence: input.accessSequence, softdatatype: Softdatatype.S7COMMP_SOFTDATATYPE_DINT,
      })));
      if (vector.operation === 'ids') {
        const offsetInfoType = input.shape === 'null' ? null : input.shape === 'scalar' ? new POffsetInfoTypeStd()
          : input.shape === 'one' ? Object.assign(new POffsetInfoTypeArray1Dim(), { arrayElementCount: input.count })
            : Object.assign(new POffsetInfoTypeArrayMDim(), { arrayElementCount: input.count, mdimArrayElementCount: [3, 2, 0, 9, 0, 0] });
        return Helper.getAggregateArrayElementAccessIds(Object.assign(new PVartypeListElement(), { offsetInfoType }));
      }
      const variable = Object.assign(new VarInfo(), {
        accessSequence: input.accessSequence, softdatatype: input.datatype, arrayElementCount: input.total,
        arrayDimensions: input.lowerBounds.map((lower, index) => new S7CommPlusArrayDimension(lower, input.counts[index])),
      });
      const result = Helper.tryCreateResolvedPrimitiveArrayElement(variable, input.requestedSymbol, input.indicesText);
      return { resolved: result.resolved, tag: snapshot(result.tag) };
    };
    const description = `${Helper.name}/${vector.operation}/${JSON.stringify(input)}`;
    if (vector.rejected) assert.throws(run, error => vector.errorType === 'OverflowException' ? error instanceof RangeError : error instanceof TypeError, description);
    else assert.deepEqual(run(), vector.result, description);
  }
});
