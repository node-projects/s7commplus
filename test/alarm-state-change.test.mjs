import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarmStateChange, S7CommPlusAlarmAssociatedValues, ValueStruct, ValueUSInt, ValueTimestamp, ValueBlobArray, ValueBlob, ValueUInt } from '../dist/index.js';
import { Ids } from '../dist/constants.js';

test('alarm state changes match C# timestamps, associated values and subtype diagnostics', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmStateChange'); assert.equal(cases.length, 20);
  for (const v of cases) {
    const str = new ValueStruct(0);
    str.addStructElement(Ids.AS_CGS_AllStatesInfo, new ValueUSInt(255));
    str.addStructElement(Ids.AS_CGS_Timestamp, new ValueTimestamp(BigInt(v.timestamp)));
    str.addStructElement(Ids.AS_CGS_AssociatedValues, new ValueBlobArray([new ValueBlob(0, []), new ValueBlob(Ids.TI_INT, [255, 254])]));
    str.addStructElement(Ids.AS_CGS_AckTimestamp, new ValueTimestamp(BigInt(v.ack)));
    const result = S7CommPlusAlarmStateChange.fromValueStruct(str);
    assert.equal(result.subtypeId, v.initialSubtype); result.subtypeId = v.subtype;
    assert.equal(result.timestamp, BigInt(v.ticks)); assert.equal(result.ackTimestamp, BigInt(v.ackTicks)); assert.equal(result.allStatesInfo, v.states);
    assert.equal(result.associatedValues.getValue(1).getSignedInteger(), BigInt(v.associated));
    assert.equal(result.toString().replaceAll('\r\n', '\n'), v.diagnostic);
  }
});
test('alarm state change rejects missing or incorrectly typed fields and preserves DateTime defaults', () => {
  const empty = new S7CommPlusAlarmStateChange(); assert.throws(() => empty.toString());
  empty.associatedValues = new S7CommPlusAlarmAssociatedValues(); assert.ok(empty.toString().includes('<Timestamp>01/01/0001 00:00:00</Timestamp>'));
  const fields = [Ids.AS_CGS_AllStatesInfo, Ids.AS_CGS_Timestamp, Ids.AS_CGS_AssociatedValues, Ids.AS_CGS_AckTimestamp];
  const values = [new ValueUSInt(1), new ValueTimestamp(0n), new ValueBlobArray([]), new ValueTimestamp(0n)];
  for (let bad = 0; bad < fields.length; bad++) for (const missing of [true, false]) {
    const str = new ValueStruct(0);
    fields.forEach((field, i) => { if (i !== bad || !missing) str.addStructElement(field, i === bad ? new ValueUInt(1) : values[i]); });
    assert.throws(() => S7CommPlusAlarmStateChange.fromValueStruct(str));
  }
});
