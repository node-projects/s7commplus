// Port of Core/ExploreRequest.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Writer } from '../binary.js';
import { Functioncode } from '../constants.js';
import { header } from '../protocol.js';
import { ValueStruct } from './struct-values.js';
import type { IS7pRequest } from './basic-requests.js';

export class ExploreRequest implements IS7pRequest {
  private transportFlags = 0x34;
  exploreId = 0;
  exploreRequestId = 0;
  exploreChildsRecursive = 0;
  exploreParents = 0;
  filterData: ValueStruct | null = null;
  addressList: number[] = [];
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  readonly functionCode = Functioncode.Explore;
  constructor(public protocolVersion: number) {}
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.bytes(header(this.functionCode, this.sequenceNumber, this.sessionId, this.transportFlags).build());
    buffer.u32(this.exploreId).vlq(this.exploreRequestId).u8(this.exploreChildsRecursive).u8(this.withIntegrityId ? 1 : 0).u8(this.exploreParents);
    if (this.filterData !== null) { buffer.u8(1); this.filterData.serialize(buffer); }
    buffer.u8(0).vlq(this.addressList.length);
    for (const id of this.addressList) buffer.vlq(id);
    if (this.withIntegrityId) buffer.vlq(this.integrityId);
    buffer.u32(0);
    if (this.withIntegrityId) buffer.u8(0);
    return buffer.length - start;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    let text = '<ExploreRequest>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('SessionId', this.sessionId) + tag('TransportFlags', this.transportFlags)
      + '<RequestSet>' + EOL + tag('ExploreId', this.exploreId) + tag('ExploreRequestId', this.exploreRequestId)
      + tag('ExploreChildsRecursive', this.exploreChildsRecursive) + tag('ExploreParents', this.exploreParents)
      + '<AddressList>' + EOL;
    for (const id of this.addressList) text += '<Id>' + id + '</Id>';
    return text + '</AddressList>' + EOL + '</RequestSet>' + EOL + '</ExploreRequest>' + EOL;
  }
}
