// Port of Core/ExploreResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Reader } from '../binary.js';
import { ElementID, Functioncode, Opcode } from '../constants.js';
import { PObject } from './p-object.js';
import { S7p } from './s7p.js';
import type { IS7pResponse } from './multi-variable-responses.js';

export class ExploreResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  exploreId = 0;
  objects: PObject[] | null = null;
  readonly functionCode = Functioncode.Explore;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = false;
  constructor(public protocolVersion: number) {}
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value;
    this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    this.exploreId = S7p.decodeUInt32(buffer).value;
    if (this.withIntegrityId) this.integrityId = buffer.count();
    let reportedLength = buffer.offset - start;
    this.objects = [];
    const reference = { value: this.objects };
    try { reportedLength += S7p.decodeObjectList(buffer, reference).length; }
    finally { this.objects = reference.value; }
    return reportedLength;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<ExploreResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + tag('ExploreId', this.exploreId)
      + '<Objects>' + this.objects!.map(o => o.toString()).join('') + '</Objects>' + EOL
      + '</ResponseSet>' + EOL + '</ExploreResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader, withIntegrityId: boolean): ExploreResponse | null {
    const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
    if (opcode !== Opcode.Response) return null;
    S7p.decodeUInt16(pdu); const fn = S7p.decodeUInt16(pdu).value; S7p.decodeUInt16(pdu);
    if (fn !== Functioncode.Explore) return null;
    const response = new ExploreResponse(version);
    response.withIntegrityId = withIntegrityId;
    response.deserialize(pdu);
    return response;
  }
}
