import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { S7CommPlusAlarm, PObject, ValueWString, ValueLWord, ValueUSInt, ValueUInt, ValueDInt, ValueUDInt, ValueBlob, ValueStruct, ValueTimestamp, ValueBlobArray, ValueBlobSparseArray, BlobEntry } from '../dist/index.js';
import { Ids } from '../dist/constants.js';
import { Reader } from '../dist/index.js';
function object(state, messageType) {
  const obj = new PObject(123, 456, 0);
  for (const [id, value] of [[Ids.ObjectVariableTypeName, new ValueWString('alarm')], [Ids.DAI_CPUAlarmID, new ValueLWord(0xfedcba9887654321n)],
    [Ids.DAI_AllStatesInfo, new ValueUSInt(255)], [Ids.DAI_AlarmDomain, new ValueUInt(65535)], [Ids.DAI_MessageType, new ValueDInt(messageType)],
    [Ids.DAI_HmiInfo, new ValueBlob(0, Buffer.from('010200011234567809010203abcd040506', 'hex'))], [Ids.DAI_SequenceCounter, new ValueUDInt(0xffffffff)]]) obj.addAttribute(id, value);
  const str = new ValueStruct(0);
  str.addStructElement(Ids.AS_CGS_AllStatesInfo, new ValueUSInt(1)); str.addStructElement(Ids.AS_CGS_Timestamp, new ValueTimestamp(123456789n));
  str.addStructElement(Ids.AS_CGS_AssociatedValues, new ValueBlobArray([new ValueBlob(0, []), new ValueBlob(Ids.TI_INT, [255, 254])]));
  str.addStructElement(Ids.AS_CGS_AckTimestamp, new ValueTimestamp(987654321n));
  if (['coming', 'both'].includes(state)) obj.addAttribute(Ids.DAI_Coming, str);
  if (['going', 'both'].includes(state)) obj.addAttribute(Ids.DAI_Going, str);
  obj.addAttribute(Ids.DAI_AlarmTexts_Rid, new ValueBlobSparseArray(new Map([[ (1033 << 16) | 2, new BlobEntry(0, Buffer.from('English @1%d@')) ], [ (1031 << 16) | 2, new BlobEntry(0, Buffer.from('Deutsch @1%d@')) ]])));
  return obj;
}
test('complete alarm objects match C# state precedence, source IDs, language selection and diagnostics', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarm'); assert.equal(cases.length, 32);
  for (const v of cases) {
    const obj = object(v.state, v.messageType), alarm = S7CommPlusAlarm.fromNotificationObject(obj, v.language);
    if (v.isNull) { assert.equal(alarm, null); continue; }
    assert.equal(alarm.sourceRelationId, v.sourceRelationId); assert.equal(alarm.sourceAlarmId, v.sourceAlarmId);
    assert.equal(alarm.alarmTexts.languageId, v.selectedLanguage); assert.equal(alarm.toString().replaceAll('\r\n', '\n'), v.diagnostic);
    assert.equal(alarm.alarmTextsByLanguage.get(1033).alarmText, 'English -2');
    assert.equal(alarm.alarmTextsByLanguage.get(1031).alarmText, 'Deutsch -2');
    if (v.language !== 999) assert.equal(alarm.alarmTexts, alarm.alarmTextsByLanguage.get(v.selectedLanguage));
    assert.equal(obj.getAttribute(Ids.DAI_AlarmTexts_Rid).getValue().size, 2);
  }
});
test('alarm decoder validates required attribute types and preserves uninitialized defaults', () => {
  assert.throws(() => new S7CommPlusAlarm().toString());
  const valid = object('coming', 1);
  for (const id of valid.attributes.keys()) {
    const missing = object('coming', 1); missing.attributes.delete(id);
    if (id === Ids.DAI_Coming) assert.equal(S7CommPlusAlarm.fromNotificationObject(missing, 0), null);
    else assert.throws(() => S7CommPlusAlarm.fromNotificationObject(missing, 0));
    const wrong = object('coming', 1); wrong.attributes.set(id, new ValueStruct(42));
    assert.throws(() => S7CommPlusAlarm.fromNotificationObject(wrong, 0));
  }
});

test('C# inbound alarm bytes decode into typed PObject attributes usable by the alarm service', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarm');
  assert.equal(cases.length, 32);
  for (const v of cases) {
    const reader = new Reader(Buffer.from(v.wireHex, 'hex')), obj = PObject.deserialize(reader);
    assert.equal(reader.remaining, 0); assert.ok(obj.getAttribute(Ids.DAI_CPUAlarmID) instanceof ValueLWord);
    const alarm = S7CommPlusAlarm.fromNotificationObject(obj, v.language);
    if (v.isNull) assert.equal(alarm, null);
    else assert.equal(alarm.toString().replaceAll('\r\n', '\n'), v.diagnostic);
  }
});
