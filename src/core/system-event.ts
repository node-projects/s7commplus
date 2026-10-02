// Port of Core/SystemEvent.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { S7p } from './s7p.js';
import { Reader } from '../binary.js';
import { Datatype, Ids } from '../constants.js';
import { PValue } from './p-value.js';
import { ValueStruct } from './struct-values.js';
import { ValueLInt } from './primitive-values.js';

export class SystemEvent {
  transportFlags = 0;
  returnValue = 0n;
  reserved1 = 0;
  confirmedBytes = 0;
  reserved2 = 0;
  reserved3 = 0;
  isData = false;
  data: PValue | null = null;
  isMessage = false;
  message: string | null = null;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    this.reserved1 = S7p.decodeUInt32(buffer).value; this.confirmedBytes = S7p.decodeUInt32(buffer).value;
    this.reserved2 = S7p.decodeUInt32(buffer).value; this.reserved3 = S7p.decodeUInt32(buffer).value;
    const remainingLength = buffer.remaining;
    if (remainingLength >= 4) {
      const peekType = S7p.decodeUInt32(buffer).value; buffer.offset -= 4;
      if (peekType === Datatype.Struct) {
        this.isData = true; this.isMessage = false;
        this.data = PValue.deserialize(buffer, true);
      }
    }
    if (!this.isData && remainingLength > 0) {
      this.isMessage = true;
      this.message = S7p.decodeWString(buffer, remainingLength).value;
    }
    // The C# method reports zero; Reader.offset tracks actual consumption.
    return 0;
  }
  isFatalError(): boolean {
    if (this.data !== null) {
      try {
        if (!(this.data instanceof ValueStruct)) return true;
        const value = this.data.getStructElement(Ids.ReturnValue);
        return !(value instanceof ValueLInt) || value.getValue() < 0n;
      } catch { return true; }
    }
    return false;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<SystemEvent>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('Reserved1', this.reserved1) + tag('ConfirmedBytes', this.confirmedBytes)
      + '<Reserved2>' + this.reserved2 + '</ReReserved2served1>' + EOL
      + tag('Reserved3', this.reserved3) + tag('Data', this.isData ? this.data!.toString() : '')
      + tag('Message', !this.isData && this.isMessage ? this.message : '') + '</SystemEvent>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): SystemEvent | null {
    const version = S7p.decodeByte(pdu).value;
    if (version !== 0xfe) return null;
    const event = new SystemEvent(version); event.deserialize(pdu); return event;
  }
}
