// Port of Alarming/S7CommPlusAlarm.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Ids } from '../constants.js';
import { PObject } from '../core/p-object.js';
import { ValueWString, ValueLWord, ValueUSInt, ValueUInt, ValueDInt, ValueUDInt } from '../core/primitive-values.js';
import { ValueBlob, ValueBlobSparseArray } from '../core/blob-values.js';
import { ValueStruct } from '../core/struct-values.js';
import { S7CommPlusAlarmHmiInfo } from './alarm-hmi-info.js';
import { S7CommPlusAlarmStateChange } from './alarm-state-change.js';
import { S7CommPlusAlarmTexts } from './alarm-texts.js';
import { SiemensOmsEnumNames } from '../core/siemens-oms-enums.js';
export { SiemensOmsAlarmMessageType } from '../core/siemens-oms-enums.js';

export class S7CommPlusAlarm {
  objectVariableTypeName: string | null = null;
  cpuAlarmId = 0n;
  get sourceRelationId(): number { return Number((this.cpuAlarmId >> 32n) & 0xffffffffn); }
  get sourceAlarmId(): number { return Number((this.cpuAlarmId >> 16n) & 0xffffn); }
  allStatesInfo = 0;
  alarmDomain = 0;
  messageType = 0;
  sequenceCounter = 0;
  alarmTexts: S7CommPlusAlarmTexts | null = null;
  alarmTextsByLanguage: ReadonlyMap<number, S7CommPlusAlarmTexts> = new Map();
  hmiInfo: S7CommPlusAlarmHmiInfo | null = null;
  alarmClassName = '';
  stateChange: S7CommPlusAlarmStateChange | null = null;
  toString(): string {
    if (this.objectVariableTypeName === null || this.hmiInfo === null || this.stateChange === null) throw new TypeError('Alarm metadata is null');
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>${EOL}`;
    let text = '<S7CommPlusAlarm>' + EOL + tag('ObjectVariableTypeName', this.objectVariableTypeName) + tag('CpuAlarmId', this.cpuAlarmId)
      + tag('SourceRelationId', this.sourceRelationId) + tag('SourceAlarmId', this.sourceAlarmId) + tag('AllStatesInfo', this.allStatesInfo)
      + tag('AlarmDomain', this.alarmDomain) + tag('MessageType', this.messageType)
      + tag('MessageTypeName', SiemensOmsEnumNames.alarmMessageTypeName(this.messageType))
      + tag('AlarmClassName', this.alarmClassName.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;'))
      + '<HmiInfo>' + EOL + this.hmiInfo.toString() + '</HmiInfo>' + EOL
      + '<StateChange>' + EOL + this.stateChange.toString() + '</StateChange>' + EOL + tag('SequenceCounter', this.sequenceCounter);
    text += this.alarmTexts === null ? '<AlarmTexts></AlarmTexts>' + EOL : '<AlarmTexts>' + EOL + this.alarmTexts.toString() + '</AlarmTexts>' + EOL;
    return text + '</S7CommPlusAlarm>' + EOL;
  }
  static fromNotificationObject(pobj: PObject, alarmtextsLanguageId: number,
    textListResolver: (((name: string, value: bigint, languageId: number) => string | null) &
      { languageIds?: Iterable<number> }) | null = null): S7CommPlusAlarm | null {
    const attribute = <T>(id: number, type: abstract new (...args: any[]) => T): T => {
      const value = pobj.getAttribute(id);
      if (!(value instanceof type)) throw new TypeError(`Unexpected alarm attribute type for ${id}`);
      return value;
    };
    const dai = new S7CommPlusAlarm();
    dai.objectVariableTypeName = attribute(Ids.ObjectVariableTypeName, ValueWString).getValue();
    dai.cpuAlarmId = attribute(Ids.DAI_CPUAlarmID, ValueLWord).getValue();
    dai.allStatesInfo = attribute(Ids.DAI_AllStatesInfo, ValueUSInt).getValue();
    dai.alarmDomain = attribute(Ids.DAI_AlarmDomain, ValueUInt).getValue();
    dai.messageType = attribute(Ids.DAI_MessageType, ValueDInt).getValue();
    dai.hmiInfo = S7CommPlusAlarmHmiInfo.fromValueBlob(attribute(Ids.DAI_HmiInfo, ValueBlob));
    dai.sequenceCounter = attribute(Ids.DAI_SequenceCounter, ValueUDInt).getValue();
    const daiId = pobj.attributes.has(Ids.DAI_Coming) ? Ids.DAI_Coming : pobj.attributes.has(Ids.DAI_Going) ? Ids.DAI_Going : 0;
    if (daiId === 0) return null;
    dai.stateChange = S7CommPlusAlarmStateChange.fromValueStruct(attribute(daiId, ValueStruct)); dai.stateChange.subtypeId = daiId;
    const texts = S7CommPlusAlarmTexts.fromNotificationBlobAllLanguages(attribute(Ids.DAI_AlarmTexts_Rid, ValueBlobSparseArray));
    if (alarmtextsLanguageId > 0) S7CommPlusAlarmTexts.addInvariantTranslations(texts, [alarmtextsLanguageId]);
    if (textListResolver?.languageIds) S7CommPlusAlarmTexts.addInvariantTranslations(texts, textListResolver.languageIds);
    for (const alarmTexts of texts.values()) alarmTexts.applyAssociatedValues(dai.stateChange.associatedValues, textListResolver);
    dai.alarmTextsByLanguage = texts;
    if (alarmtextsLanguageId === 0) dai.alarmTexts = S7CommPlusAlarmTexts.firstOrEmpty(texts);
    else {
      dai.alarmTexts = texts.get(alarmtextsLanguageId) ?? new S7CommPlusAlarmTexts();
      dai.alarmTexts.languageId = alarmtextsLanguageId;
    }
    return dai;
  }
}
