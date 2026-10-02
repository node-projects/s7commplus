// Port of Alarming/S7CommPlusAlarmHmiInfo.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { S7p } from '../core/s7p.js';
import { Utils } from '../core/utils.js';
import { requireClrReference } from '../internal/clr-reference.js';
import type { ValueBlob } from '../core/blob-values.js';

export class S7CommPlusAlarmHmiInfo {
  syntaxId = 0;
  version = 0;
  clientAlarmId = 0;
  priority = 0;
  reserved1 = 0;
  reserved2 = 0;
  reserved3 = 0;
  alarmClass = 0;
  producer = 0;
  groupId = 0;
  flags = 0;
  toString(): string {
    const tag = (name: string, value: number) => `<${name}>${value}</${name}>${EOL}`;
    let text = '<S7CommPlusAlarmHmiInfo>' + EOL;
    text += tag('SyntaxId', this.syntaxId) + tag('Version', this.version) + tag('ClientAlarmId', this.clientAlarmId) + tag('Priority', this.priority);
    if (this.syntaxId >= 257) {
      text += tag('Reserved1', this.reserved1) + tag('Reserved2', this.reserved2) + tag('Reserved3', this.reserved3);
      if (this.syntaxId >= 258) text += tag('AlarmClass', this.alarmClass) + tag('Producer', this.producer) + tag('GroupId', this.groupId) + tag('Flags', this.flags);
    }
    return text + '</S7CommPlusAlarmHmiInfo>' + EOL;
  }
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.syntaxId = S7p.decodeUInt16(buffer).value;
    this.version = S7p.decodeUInt16(buffer).value;
    this.clientAlarmId = S7p.decodeUInt32(buffer).value;
    this.priority = S7p.decodeByte(buffer).value;
    if (this.syntaxId >= 257) {
      this.reserved1 = S7p.decodeByte(buffer).value;
      this.reserved2 = S7p.decodeByte(buffer).value;
      this.reserved3 = S7p.decodeByte(buffer).value;
      if (this.syntaxId >= 258) {
        this.alarmClass = S7p.decodeUInt16(buffer).value;
        this.producer = S7p.decodeByte(buffer).value;
        this.groupId = S7p.decodeByte(buffer).value;
        this.flags = S7p.decodeByte(buffer).value;
      }
    }
    return buffer.offset - start;
  }
  static fromValueBlob(blob: ValueBlob): S7CommPlusAlarmHmiInfo {
    const info = new S7CommPlusAlarmHmiInfo(), bytes = requireClrReference(requireClrReference(blob).getValue());
    let pos = 0;
    info.syntaxId = Utils.getUInt16(bytes, pos); pos += 2;
    info.version = Utils.getUInt16(bytes, pos); pos += 2;
    info.clientAlarmId = Utils.getUInt32(bytes, pos); pos += 4;
    info.priority = Utils.getUInt8(bytes, pos); pos++;
    if (info.syntaxId >= 257) {
      info.reserved1 = Utils.getUInt8(bytes, pos); pos++;
      info.reserved2 = Utils.getUInt8(bytes, pos); pos++;
      info.reserved3 = Utils.getUInt8(bytes, pos); pos++;
      if (info.syntaxId >= 258) {
        info.alarmClass = Utils.getUInt16(bytes, pos); pos += 2;
        info.producer = Utils.getUInt8(bytes, pos); pos++;
        info.groupId = Utils.getUInt8(bytes, pos); pos++;
        info.flags = Utils.getUInt8(bytes, pos);
      }
    }
    return info;
  }
}
