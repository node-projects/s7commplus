// Port of Core/GetVarSubStreamedResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { S7p } from './s7p.js';
import { Reader } from '../binary.js';
import { Functioncode, Opcode } from '../constants.js';
import { PValue } from './p-value.js';
import type { IS7pResponse } from './multi-variable-responses.js';
import './multi-variable-responses.js';

export class GetVarSubstreamedResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  value: PValue | null = null;
  readonly functionCode = Functioncode.GetVarSubStreamed;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value;
    this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    S7p.decodeByte(buffer);
    const valueStart = buffer.offset;
    this.value = PValue.deserialize(buffer);
    const valueBytes = buffer.offset - valueStart;
    this.integrityId = buffer.count();
    return buffer.offset - start - valueBytes;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<GetVarSubstreamedResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + '</ResponseSet>' + EOL
      + tag('IntegrityId', this.integrityId) + '</GetVarSubstreamedResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): GetVarSubstreamedResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu); const fn = S7p.decodeUInt16(pdu).value; S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.GetVarSubStreamed) return null;
    const response = new GetVarSubstreamedResponse(version);
    response.deserialize(pdu);
    return response;
  }
}
