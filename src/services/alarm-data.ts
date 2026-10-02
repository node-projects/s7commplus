// Port of Services/AlarmData.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { S7CommPlusConfiguredAlarmInfo } from '../alarming/configured-alarm-info.js';
import { S7CommPlusAlarmTexts } from '../alarming/alarm-texts.js';
export class AlarmData {
  multipleStai: S7CommPlusConfiguredAlarmInfo | null = null;
  alText = new S7CommPlusAlarmTexts();
  constructor(public relationId: number) {}
  getCpuAlarmId(): bigint {
    if (this.multipleStai === null) throw new TypeError('MultipleStai is null');
    return (BigInt(this.relationId) << 32n) | (BigInt(this.multipleStai.alid) << 16n);
  }
  deserialize(buffer: Reader): number { this.multipleStai = new S7CommPlusConfiguredAlarmInfo(); return this.multipleStai.deserialize(buffer); }
  toString(): string {
    let text = '<AlarmData>' + EOL + `<CpuAlarmId>${this.getCpuAlarmId()}</CpuAlarmId>${EOL}<RelationId>${this.relationId}${EOL}</RelationId>${EOL}`
      + '<MultipleStai>' + EOL + this.multipleStai!.toString() + '</MultipleStai>' + EOL + '<AlText>' + EOL;
    for (const field of ['infotext', 'alarmText', 'additionalText1', 'additionalText2', 'additionalText3', 'additionalText4', 'additionalText5', 'additionalText6', 'additionalText7', 'additionalText8', 'additionalText9', 'unknownValue1', 'unknownValue2'] as const) {
      const name = field[0].toUpperCase() + field.slice(1); text += `<${name}>${this.alText[field] ?? ''}</${name}>${EOL}`;
    }
    return text + '</AlText>' + EOL + '</AlarmData>' + EOL;
  }
}
