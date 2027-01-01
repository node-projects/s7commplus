// Port of Services/S7CommPlusAlarmBrowseService.cs. LGPL-3.0-or-later.
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { Reader } from '../binary.js';
import { ValueBlob, ValueBlobArray, ValueBlobSparseArray } from '../core/blob-values.js';
import { AlarmData } from './alarm-data.js';
import { S7Consts } from '../net/errors.js';
import { decodeText } from '../internal/text-encoding.js';
import type { IS7CommPlusProtocolSession } from '../internal/protocol-session.js';
import { S7CommPlusProtocolRequests } from '../internal/protocol-requests.js';
import { ExploreRequest } from '../core/explore-request.js';
import { Ids } from '../constants.js';
import { S7CommPlusAlarm } from '../alarming/alarm.js';
import { S7CommPlusAlarmClassParser } from '../alarming/alarm-class-parser.js';

export class S7CommPlusAlarmBrowseService {
  private readonly requests: S7CommPlusProtocolRequests;
  constructor(session: IS7CommPlusProtocolSession) { this.requests = new S7CommPlusProtocolRequests(session); }
  async getAlarmClasses() {
    const { result, response } = await this.requests.explore(Ids.NativeObjects_thePLCProgram_Rid, [Ids.Block_AlarmDescription]);
    if (result !== 0 || !response?.objects) return { result: result || S7Consts.errIsoInvalidPDU, classes: [] };
    return S7CommPlusAlarmClassParser.parse(response.objects);
  }
  async exploreASAlarms(alarms: Map<bigint, AlarmData>, languageId: number): Promise<number> {
    let reply = await this.requests.explore(0x8a7e0000, null);
    if (reply.result !== 0) return reply.result;
    const root = reply.response!.objects!.find(o => o.relationId === 0x8a7e0000);
    if (!root) throw new Error('Missing ASAlarms object');
    const stai = root.getObjects().find(o => o.classId === Ids.MultipleSTAI_Class_Rid);
    if (!stai) throw new Error('Missing MultipleSTAI object');
    const addAlarms = (relationId: number, value: unknown) => {
      if (!(value instanceof ValueBlobSparseArray) || value.constructor !== ValueBlobSparseArray) return;
      for (const entry of requireClrReference(value.getValue()).values()) {
        const alarm = new AlarmData(relationId); alarm.deserialize(new Reader(requireClrArgument(entry.value, 'buffer')));
        const id = alarm.getCpuAlarmId(); if (alarms.has(id)) throw new Error('Duplicate CPU alarm ID'); alarms.set(id, alarm);
      }
    };
    addAlarms(0x8a7e0000, stai.getAttribute(Ids.MultipleSTAI_STAIs));
    reply = await this.requests.explore(Ids.NativeObjects_thePLCProgram_Rid, [Ids.ObjectVariableTypeParentObject, Ids.MultipleSTAI_STAIs]);
    if (reply.result !== 0) return reply.result;
    const program = reply.response!.objects!.find(o => o.classId === Ids.PLCProgram_Class_Rid);
    if (!program) throw new Error('Missing PLC program object');
    for (const object of program.getObjects()) {
      const classes = object.getObjectsByClassId(Ids.MultipleSTAI_Class_Rid);
      if (classes.length > 0) addAlarms(object.relationId, classes[0].getAttribute(Ids.MultipleSTAI_STAIs));
    }
    reply = await this.requests.explore(0x8a360000 + (languageId & 0xffff), null, 0);
    if (reply.result !== 0) return reply.result;
    const library = reply.response!.objects!.find(o => o.classId === Ids.TextLibraryClassRID);
    if (!library) return S7Consts.errIsoInvalidPDU;
    const offsets = library.getAttribute(Ids.TextLibraryOffsetArea), strings = library.getAttribute(Ids.TextLibraryStringArea);
    if (!(offsets instanceof ValueBlobArray) || !(strings instanceof ValueBlob)) return S7Consts.errIsoInvalidPDU;
    const tables = requireClrReference(offsets.getValue()), textTable = strings.getValue();
    if (tables.length < 3 || textTable === null) return S7Consts.errIsoInvalidPDU;
    this.getTexts(requireClrReference(tables[0]).getValue(), requireClrReference(tables[1]).getValue(), requireClrReference(tables[2]).getValue(), textTable, alarms, languageId);
    return 0;
  }
  private getTexts(table1: Buffer, table2: Buffer, table3: Buffer, strings: Buffer, alarms: Map<bigint, AlarmData>, languageId: number): void {
    const first = new Reader(table1); first.offset = 16;
    const count1 = first.u32LE();
    for (let i = 0; i < count1; i++) {
      const relationId = first.u32LE(), offset1 = first.u32LE(), second = new Reader(table2); second.offset = offset1;
      const count2 = second.u32LE();
      for (let j = 0; j < count2; j++) {
        const alid = second.u16LE(), offset2 = second.u32LE(), id = (BigInt(relationId) << 32n) | (BigInt(alid) << 16n);
        const alarm = alarms.get(id); if (!alarm) continue;
        alarm.alText.languageId = languageId;
        const third = new Reader(table3); third.offset = offset2;
        const count3 = third.u32LE();
        for (let k = 0; k < count3; k++) {
          const type = third.u8(), offset3 = third.u32LE(), textReader = new Reader(strings); textReader.offset = offset3;
          if (type === 255) { alarm.alText.unknownValue1 = textReader.u16LE(); alarm.alText.unknownValue2 = textReader.u16LE(); }
          else {
            const length = textReader.u16LE(), text = decodeText(textReader.bytes(length), 'utf-8');
            const fields = ['infotext', 'alarmText', 'additionalText1', 'additionalText2', 'additionalText3', 'additionalText4', 'additionalText5', 'additionalText6', 'additionalText7', 'additionalText8', 'additionalText9'] as const;
            if (type < fields.length) alarm.alText[fields[type]] = text;
          }
        }
      }
    }
  }
  async getActiveAlarms(languageId: number, textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null = null): Promise<{ result: number; alarmList: (S7CommPlusAlarm | null)[] }> {
    const alarmList: (S7CommPlusAlarm | null)[] = [];
    const request = new ExploreRequest(2);
    request.exploreId = Ids.AlarmSubSystem; request.exploreRequestId = Ids.AlarmSubSystem_Update_DAI;
    request.exploreChildsRecursive = 1; request.exploreParents = 0;
    request.addressList.push(Ids.DynamicAlarmInstance_DAI_AlarmId, Ids.DynamicAlarmInstance_DAI_AllStateInformation,
      Ids.DynamicAlarmInstance_DAI_AlarmDomain, Ids.DynamicAlarmInstance_DAI_Coming, Ids.DynamicAlarmInstance_DAI_Going,
      Ids.DynamicAlarmInstance_DAI_Messagetype, Ids.DynamicAlarmInstance_DAI_HMIInformation, Ids.ObjectVariableTypeName,
      Ids.DynamicAlarmInstance_DAI_SequenceCounter, Ids.DynamicAlarmInstance_DAI_Alarmtext);
    const { result, response } = await this.requests.sendExplore(request);
    if (result !== 0) return { result, alarmList };
    for (const object of response!.objects!) alarmList.push(S7CommPlusAlarm.fromNotificationObject(object, languageId, textListResolver));
    return { result: 0, alarmList };
  }
}
