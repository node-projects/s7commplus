import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AlarmData } from '../dist/services/alarm-data.js';
import { S7CommPlusAlarmBrowseService } from '../dist/services/alarm-browse-service.js';
import { S7CommPlusConfiguredAlarmInfo } from '../dist/alarming/configured-alarm-info.js';
import { S7CommPlusAlarmHmiInfo, PObject, ValueBlobSparseArray, ValueBlobArray, ValueBlob } from '../dist/index.js';
import { Ids } from '../dist/constants.js';
test('configured alarm text tables match C# offsets, all text fields, unknown alarms and diagnostics', () => {
  const cases = JSON.parse(readFileSync(new URL('./parity-vectors.json', import.meta.url))).filter(v => v.kind === 'alarmTextTables'); assert.equal(cases.length, 2);
  for (const v of cases) {
    const alarm = new AlarmData(0xfedcba98); alarm.multipleStai = new S7CommPlusConfiguredAlarmInfo(); alarm.multipleStai.alid = 42;
    alarm.multipleStai.hmiInfo = new S7CommPlusAlarmHmiInfo(); alarm.multipleStai.lids = [];
    assert.equal(String(alarm.getCpuAlarmId()), v.id);
    const alarms = new Map(v.includeAlarm ? [[alarm.getCpuAlarmId(), alarm]] : []);
    new S7CommPlusAlarmBrowseService(null).getTexts(...v.tables.map(hex => Buffer.from(hex, 'hex')), alarms, 1031);
    assert.equal(alarm.alText.languageId, v.language); assert.equal(alarm.toString().replaceAll('\r\n', '\n'), v.diagnostic);
  }
});

test('configured alarm browse sequences subsystem/program/text-library requests and preserves errors', async () => {
  const root = new PObject(0x8a7e0000), stai = new PObject(1, Ids.MultipleSTAI_Class_Rid);
  stai.addAttribute(Ids.MultipleSTAI_STAIs, new ValueBlobSparseArray(new Map())); root.addObject(stai);
  const program = new PObject(2, Ids.PLCProgram_Class_Rid), library = new PObject(3, Ids.TextLibraryClassRID);
  library.addAttribute(Ids.TextLibraryOffsetArea, new ValueBlobArray([new ValueBlob(0, Buffer.alloc(20)), new ValueBlob(0, []), new ValueBlob(0, [])]));
  library.addAttribute(Ids.TextLibraryStringArea, new ValueBlob(0, []));
  for (const failAt of [-1, 0, 1, 2]) {
    const service = new S7CommPlusAlarmBrowseService(null), calls = [], objects = [root, program, library];
    service.requests.explore = async (...args) => { const index = calls.length; calls.push(args); return { result: index === failAt ? 19 : 0, response: { objects: [objects[index]] } }; };
    assert.equal(await service.exploreASAlarms(new Map(), 1031), failAt < 0 ? 0 : 19);
    assert.equal(calls.length, failAt < 0 ? 3 : failAt + 1);
    assert.deepEqual(calls[0], [0x8a7e0000, null]);
    if (calls.length > 1) assert.deepEqual(calls[1], [Ids.NativeObjects_thePLCProgram_Rid, [Ids.ObjectVariableTypeParentObject, Ids.MultipleSTAI_STAIs]]);
    if (calls.length > 2) assert.deepEqual(calls[2], [0x8a360000 + 1031, null, 0]);
  }
});
