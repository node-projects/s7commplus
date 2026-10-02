// Port of Core/InitSslResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { Functioncode, Opcode } from '../constants.js';
import { PObject } from './p-object.js';
import { decodeResponseObject } from './response-object.js';
import type { IS7pResponse } from './multi-variable-responses.js';
import { S7p } from './s7p.js';

export class InitSslResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  readonly functionCode = Functioncode.InitSsl;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = false;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value; this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    const prefix = buffer.offset - start;
    return prefix + ((this.returnValue & 0x4000000000000000n) !== 0n
      ? decodeResponseObject(buffer, new PObject()).count : 0);
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<InitSslResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + '</ResponseSet>' + EOL + '</InitSslResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): InitSslResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu); const fn = S7p.decodeUInt16(pdu).value; S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.InitSsl) return null;
    const response = new InitSslResponse(version); response.deserialize(pdu); return response;
  }
}
