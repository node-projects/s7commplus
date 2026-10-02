// Port of Core/SetVariableResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { S7p } from './s7p.js';
import { Reader } from '../binary.js';
import { Functioncode, Opcode } from '../constants.js';
import type { IS7pResponse } from './multi-variable-responses.js';

export class SetVariableResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  readonly functionCode = Functioncode.SetVariable;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value;
    this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    this.integrityId = buffer.count();
    return buffer.offset - start;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<SetVariableResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + '</ResponseSet>' + EOL
      + tag('IntegrityId', this.integrityId) + '</SetVariableResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): SetVariableResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu); const fn = S7p.decodeUInt16(pdu).value; S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.SetVariable) return null;
    const response = new SetVariableResponse(version);
    response.deserialize(pdu);
    return response;
  }
}
