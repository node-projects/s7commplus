// Port of Alarming/S7CommPlusConfiguredAlarmInfo.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { S7p } from '../core/s7p.js';
import { S7CommPlusAlarmHmiInfo } from './alarm-hmi-info.js';

export class S7CommPlusConfiguredAlarmInfo {
  alid = 0;
  alarmDomain = 0;
  messageType = 0;
  alarmEnabled = 0;
  hmiInfoLength = 0;
  hmiInfo: S7CommPlusAlarmHmiInfo | null = null;
  lidCount = 0;
  lids: number[] | null = null;
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.alid = S7p.decodeUInt16(buffer).value;
    this.alarmDomain = S7p.decodeUInt16(buffer).value;
    this.messageType = S7p.decodeUInt16(buffer).value;
    this.alarmEnabled = S7p.decodeByte(buffer).value;
    this.hmiInfoLength = S7p.decodeUInt16(buffer).value;
    this.hmiInfo = new S7CommPlusAlarmHmiInfo(); this.hmiInfo.deserialize(buffer);
    this.lidCount = S7p.decodeUInt16(buffer).value; this.lids = new Array<number>(this.lidCount).fill(0);
    for (let i = 0; i < this.lidCount; i++) this.lids[i] = S7p.decodeUInt32(buffer).value;
    return buffer.offset - start;
  }
  toString(): string {
    if (this.hmiInfo === null || this.lids === null) throw new TypeError('Alarm info is uninitialized');
    const tag = (name: string, value: number) => `<${name}>${value}</${name}>${EOL}`;
    return '<S7CommPlusConfiguredAlarmInfo>' + EOL + tag('Alid', this.alid) + tag('AlarmDomain', this.alarmDomain)
      + tag('MessageType', this.messageType) + tag('AlarmEnabled', this.alarmEnabled) + tag('HmiInfoLength', this.hmiInfoLength)
      + '<HmiInfo>' + EOL + this.hmiInfo.toString() + '</HmiInfo>' + EOL + tag('LidCount', this.lidCount)
      + this.lids.map(id => tag('Lid', id)).join('') + '</S7CommPlusConfiguredAlarmInfo>' + EOL;
  }
}
