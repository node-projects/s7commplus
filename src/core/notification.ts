// Port of Core/Notification.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { defineClrDictionaryField, addClrDictionaryEntry } from '../internal/clr-dictionary-map.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { S7p } from './s7p.js';
import { Reader } from '../binary.js';
import { ElementID, Opcode } from '../constants.js';
import { PValue } from './p-value.js';
import { PObject } from './p-object.js';

export enum S7CommPlusNotificationReturnCode {
  EndOfList = 0, AddressingError = 3, AddressingError1200 = 0x13, AlarmObject = 0x81,
  LegacyValue = 0x83, ValueWithUInt32Reference = 0x92, ValueWithVlqReference = 0x9b, OnlineStatusTable = 0x9c,
}

export class Notification {
  subscriptionObjectId = 0;
  unknown2 = 0;
  unknown3 = 0;
  unknown4 = 0;
  notificationCreditTick = 0;
  notificationSequenceNumber = 0;
  subscriptionChangeCounter = 0;
  /** Exact .NET DateTime ticks (100 ns since 0001-01-01), avoiding Date precision loss. */
  add1Timestamp = 0n;
  add1SubscriptionChangeCounter = 0;
  declare values: Map<number, PValue>;
  declare returnValues: Map<number, number>;
  declare onlineStatusTableValues: Map<number, number>;
  p2SubscriptionObjectId = 0;
  p2Unknown1 = 0;
  p2ReturnValue = 0;
  p2Objects: PObject[] | null = null;
  trailingBytes: Buffer | null = null;
  constructor(public protocolVersion: number) {
    defineClrDictionaryField<number, PValue>(this, 'values');
    defineClrDictionaryField<number, number>(this, 'returnValues');
    defineClrDictionaryField<number, number>(this, 'onlineStatusTableValues');
  }
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    let adjustment = 0;
    this.subscriptionObjectId = S7p.decodeUInt32(buffer).value;
    this.unknown2 = S7p.decodeUInt16(buffer).value; this.unknown3 = S7p.decodeUInt16(buffer).value; this.unknown4 = S7p.decodeUInt16(buffer).value;
    this.notificationCreditTick = S7p.decodeByte(buffer).value; this.notificationSequenceNumber = buffer.count();
    const counter = S7p.decodeByte(buffer).value;
    if (counter > 0) this.subscriptionChangeCounter = counter;
    else {
      buffer.offset--; adjustment++;
      const timestamp = BigInt.asIntN(64, S7p.decodeUInt64(buffer).value * 10n + 621355968000000000n);
      if (timestamp < 0n || timestamp > 3155378975999999999n) throw new RangeError('Notification timestamp outside DateTime range');
      this.add1Timestamp = timestamp;
      this.add1SubscriptionChangeCounter = S7p.decodeByte(buffer).value;
    }
    for (;;) {
      const code = S7p.decodeByte(buffer).value;
      if (code === S7CommPlusNotificationReturnCode.EndOfList) break;
      if (code === S7CommPlusNotificationReturnCode.ValueWithUInt32Reference || code === S7CommPlusNotificationReturnCode.ValueWithVlqReference) {
        const id = code === S7CommPlusNotificationReturnCode.ValueWithUInt32Reference ? S7p.decodeUInt32(buffer).value : buffer.count();
        const valueStart = buffer.offset, value = PValue.deserialize(buffer);
        adjustment -= buffer.offset - valueStart;
        addClrDictionaryEntry(this.values, id, value);
      } else if (code === S7CommPlusNotificationReturnCode.OnlineStatusTable) {
        const value = S7p.decodeUInt32(buffer).value; requireClrReference(this.onlineStatusTableValues).set(value >>> 24, value);
      } else if (code === S7CommPlusNotificationReturnCode.AddressingError || code === S7CommPlusNotificationReturnCode.AddressingError1200) {
        const id = S7p.decodeUInt32(buffer).value;
        addClrDictionaryEntry(this.returnValues, id, code);
      } else throw Object.assign(new Error(`Unsupported ${code === S7CommPlusNotificationReturnCode.LegacyValue ? 'legacy ' : ''}notification return code 0x${code.toString(16).toUpperCase().padStart(2, '0')} at PDU offset ${buffer.offset} of ${buffer.buffer.length}.`), { name: 'NotSupportedException' });
    }
    const peek = S7p.decodeByte(buffer).value; buffer.offset--; adjustment++;
    if (peek !== 0) {
      const part2Start = buffer.offset;
      this.p2SubscriptionObjectId = S7p.decodeUInt32(buffer).value; this.p2Unknown1 = S7p.decodeUInt16(buffer).value; this.p2ReturnValue = S7p.decodeByte(buffer).value;
      if (this.p2ReturnValue === S7CommPlusNotificationReturnCode.AlarmObject) {
        this.p2Objects = [];
        const objectStart = buffer.offset, reference = { value: this.p2Objects };
        try {
          const objects = S7p.decodeObjectList(buffer, reference);
          adjustment += objects.length - (buffer.offset - objectStart);
        } finally { this.p2Objects = reference.value; }
      } else {
        this.p2SubscriptionObjectId = this.p2Unknown1 = this.p2ReturnValue = 0;
        adjustment += buffer.offset - part2Start;
        buffer.offset = part2Start;
        this.trailingBytes = Buffer.from(buffer.bytes(buffer.remaining));
      }
    }
    return buffer.offset - start + adjustment;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    const name = (code: number) => S7CommPlusNotificationReturnCode[code] ?? String(code);
    const date = new Date(Number(this.add1Timestamp / 10000n - 62135596800000n));
    const pad = (n: number, width = 2) => String(n).padStart(width, '0');
    const timestamp = `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}.${pad(date.getUTCMilliseconds(), 3)} UTC`;
    let s = '<Notification>' + EOL + tag('ProtocolVersion', this.protocolVersion) + tag('SubscriptionObjectId', this.subscriptionObjectId)
      + tag('Unknown2', this.unknown2) + tag('Unknown3', this.unknown3) + tag('Unknown4', this.unknown4)
      + tag('NotificationCreditTick', this.notificationCreditTick) + tag('NotificationSequenceNumber', this.notificationSequenceNumber)
      + tag('SubscriptionChangeCounter', this.subscriptionChangeCounter) + tag('Add1Timestamp', timestamp)
      + tag('Add1SubscriptionChangeCounter', this.add1SubscriptionChangeCounter) + '<ValueList>' + EOL;
    for (const [id, value] of requireClrReference(this.values)) s += '<Value>' + EOL + tag('ItemRefId', id) + requireClrReference(value).toString() + '</Value>' + EOL;
    s += '</ValueList>' + EOL + '<ReturnValueList>' + EOL;
    for (const [id, code] of requireClrReference(this.returnValues)) s += '<ReturnValue>' + EOL + tag('ItemRefId', id) + tag('ReturnValue', code) + tag('ReturnValueName', name(code)) + '</ReturnValue>' + EOL;
    s += '</ReturnValueList>' + EOL + '<OnlineStatusTableValueList>' + EOL;
    for (const [id, value] of requireClrReference(this.onlineStatusTableValues)) s += '<OnlineStatusTableValue>' + EOL + tag('ItemRefId', id) + tag('RawValue', value) + '</OnlineStatusTableValue>' + EOL;
    s += '</OnlineStatusTableValueList>' + EOL + tag('P2SubscriptionObjectId', this.p2SubscriptionObjectId) + tag('P2Unknown1', this.p2Unknown1)
      + tag('P2ReturnValue', this.p2ReturnValue) + tag('P2ReturnValueName', name(this.p2ReturnValue)) + '<P2Objects>' + EOL;
    for (const object of this.p2Objects ?? []) s += object.toString();
    s += '</P2Objects>' + EOL;
    if (this.trailingBytes !== null) s += tag('TrailingBytes', [...this.trailingBytes].map(n => n.toString(16).toUpperCase().padStart(2, '0')).join('-'));
    return s + '</Notification>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): Notification | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Notification) return null;
    const notification = new Notification(version); notification.deserialize(pdu); return notification;
  }
}
