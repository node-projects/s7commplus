// Port of Core/DeleteObjectResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { Functioncode, Opcode } from '../constants.js';
import { PObject } from './p-object.js';
import { decodeResponseObject } from './response-object.js';
import type { IS7pResponse } from './multi-variable-responses.js';
import { S7p } from './s7p.js';

export class DeleteObjectResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  deleteObjectId = 0;
  errorObject: PObject | null = null;
  readonly functionCode = Functioncode.DeleteObject;
  sequenceNumber = 0;
  integrityId = 0;
  constructor(public protocolVersion: number, public withIntegrityId: boolean) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value; this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64); this.deleteObjectId = S7p.decodeUInt32(buffer).value;
    let count = buffer.offset - start;
    if ((this.returnValue & 0x4000000000000000n) !== 0n)
      { this.errorObject = new PObject(); count += decodeResponseObject(buffer, this.errorObject).count; }
    const integrityStart = buffer.offset;
    if (this.withIntegrityId) this.integrityId = buffer.count();
    return count + buffer.offset - integrityStart;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<DeleteObjectResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + tag('DeleteObjectId', this.deleteObjectId)
      + (this.errorObject?.toString() ?? '') + '</ResponseSet>' + EOL + tag('WithIntegrityId', this.withIntegrityId ? 'True' : 'False')
      + tag('IntegrityId', this.integrityId) + '</DeleteObjectResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader, withIntegrityId: boolean): DeleteObjectResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu); const fn = S7p.decodeUInt16(pdu).value; S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.DeleteObject) return null;
    const response = new DeleteObjectResponse(version, withIntegrityId); response.deserialize(pdu); return response;
  }
}
