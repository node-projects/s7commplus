// Port of Core/GetVariableResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { S7p } from './s7p.js';
import { Reader } from '../binary.js';
import { Opcode, Functioncode } from '../constants.js';
import { PValue } from './p-value.js';
import type { IS7pResponse } from './multi-variable-responses.js';
import './primitive-values.js';
import './descriptor-values.js';
import './time-values.js';
import './blob-values.js';
import './struct-values.js';

export class GetVariableResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  value: PValue | null = null;
  readonly functionCode = Functioncode.GetVariable;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value;
    this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    let reportedLength = buffer.offset - start;
    const valueStart = buffer.offset;
    this.value = GetVariableResponse.tryDeserializeValue(buffer);
    if (this.value === null) {
      buffer.offset = valueStart;
      S7p.decodeByte(buffer);
      reportedLength++;
      this.value = GetVariableResponse.tryDeserializeValue(buffer);
    }
    const integrityStart = buffer.offset;
    this.integrityId = buffer.count();
    return reportedLength + buffer.offset - integrityStart;
  }
  private static tryDeserializeValue(buffer: Reader): PValue | null {
    const start = buffer.offset;
    try { return PValue.deserialize(buffer); }
    catch { buffer.offset = start; return null; }
  }
  toString(): string {
    let text = '<GetVariableResponse>' + EOL;
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    text += tag('ProtocolVersion', this.protocolVersion) + tag('SequenceNumber', this.sequenceNumber)
      + tag('TransportFlags', this.transportFlags) + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue);
    if (this.value !== null) text += this.value.toString() + EOL;
    return text + '</ResponseSet>' + EOL + tag('IntegrityId', this.integrityId) + '</GetVariableResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): GetVariableResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu);
    const fn = S7p.decodeUInt16(pdu).value;
    S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.GetVariable) return null;
    const response = new GetVariableResponse(version);
    response.deserialize(pdu);
    return response;
  }
}
