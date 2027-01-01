// Port of Core/CreateObjectResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { Functioncode, Opcode } from '../constants.js';
import { PObject } from './p-object.js';
import type { IS7pResponse } from './multi-variable-responses.js';
import { S7p } from './s7p.js';

export class CreateObjectResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  objectIdCount = 0;
  objectIds: number[] | null = null;
  responseObject: PObject | null = null;
  readonly functionCode = Functioncode.CreateObject;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = false;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value; this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = S7p.decodeUInt64Vlq(buffer).value; this.objectIdCount = S7p.decodeByte(buffer).value;
    this.objectIds = [];
    for (let i = 0; i < this.objectIdCount; i++) this.objectIds.push(buffer.count());
    const prefix = buffer.offset - start;
    // A VLQ integrity counter can also begin with the object marker 0xAB.
    if ((this.transportFlags & 0x02) === 0) return prefix;
    const reference = { value: this.responseObject };
    try { return prefix + S7p.decodeObject(buffer, this.responseObject, false, 0, reference).length; }
    finally { this.responseObject = reference.value; }
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<CreateObjectResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + tag('ObjectIdCount', this.objectIdCount)
      + this.objectIds!.map(id => tag('ObjectId', id)).join('')
      + tag('ResponseObject', this.responseObject?.toString() ?? '') + '</ResponseSet>' + EOL + '</CreateObjectResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): CreateObjectResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu); const fn = S7p.decodeUInt16(pdu).value; S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.CreateObject) return null;
    const response = new CreateObjectResponse(version); response.deserialize(pdu); return response;
  }
}
