// Port of Core/GetMultiVariablesRequest.cs and SetMultiVariablesRequest.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Writer } from '../binary.js';
import { ItemAddress } from '../address.js';
import { Functioncode, Ids } from '../constants.js';
import { header, qualifier } from '../protocol.js';
import { PValue } from './p-value.js';
import { S7p } from './s7p.js';
import { ValueStruct } from './struct-values.js';
import type { IS7pRequest } from './basic-requests.js';
const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;

export class GetMultiVariablesRequest implements IS7pRequest {
  private static objectQualifierLength: number | undefined;
  private transportFlags = 0x34;
  omitSymbolCrc = false;
  linkId = 0;
  addressList: ItemAddress[] = [];
  get itemCount(): number { return this.addressList.length; }
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  readonly functionCode = Functioncode.GetMultiVariables;
  constructor(public protocolVersion: number) {}
  getProtocolVersion(): number { return this.protocolVersion; }
  getSerializedLength(integrityId = this.integrityId): number {
    // Addresses are mutable. Only the fixed object qualifier is reusable.
    let fieldCount = 0, addressLength = 0;
    for (const address of this.addressList) {
      fieldCount += address.getNumberOfFields();
      addressLength += address.getSerializedLength(this.omitSymbolCrc);
    }
    const qualifierLength = GetMultiVariablesRequest.objectQualifierLength ??= qualifier(new Writer()).length;
    return 18 + S7p.getUInt32VlqLength(this.addressList.length) + S7p.getUInt32VlqLength(fieldCount)
      + addressLength + qualifierLength + (this.withIntegrityId ? S7p.getUInt32VlqLength(integrityId) : 0) + 4;
  }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    let fieldCount = 0;
    buffer.bytes(header(this.functionCode, this.sequenceNumber, this.sessionId, this.transportFlags).build());
    buffer.u32(this.linkId).vlq(this.addressList.length);
    for (const address of this.addressList) fieldCount += address.getNumberOfFields();
    buffer.vlq(fieldCount);
    for (const address of this.addressList) address.serialize(buffer, this.omitSymbolCrc);
    qualifier(buffer);
    if (this.withIntegrityId) buffer.vlq(this.integrityId);
    buffer.u32(0);
    return buffer.length - start;
  }
  toString(): string {
    let text = '<GetMultiVariablesRequest>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('SessionId', this.sessionId) + tag('TransportFlags', this.transportFlags)
      + '<RequestSet>' + EOL + tag('LinkId', this.linkId) + tag('ItemCount', this.addressList.length);
    let fieldCount = 0;
    for (const address of this.addressList) fieldCount += address.getNumberOfFields();
    text += tag('NumberOfFields', fieldCount) + '<AddressList>' + EOL;
    for (const address of this.addressList) text += address.toString();
    return text + '</AddressList>' + EOL + '</RequestSet>' + EOL + '</GetMultiVariablesRequest>' + EOL;
  }
}

export class SetMultiVariablesRequest implements IS7pRequest {
  private transportFlags = 0x34;
  omitSymbolCrc = false;
  inObjectId = 0;
  addressList: number[] = [];
  addressListVar: ItemAddress[] = [];
  valueList: PValue[] = [];
  useRawAddressList = false;
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  readonly functionCode = Functioncode.SetMultiVariables;
  constructor(public protocolVersion: number) {}
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.bytes(header(this.functionCode, this.sequenceNumber, this.sessionId, this.transportFlags).build());
    buffer.u32(this.inObjectId).vlq(this.valueList.length);
    if (this.inObjectId > 0 || this.useRawAddressList) {
      buffer.vlq(this.addressList.length);
      for (const id of this.addressList) buffer.vlq(id);
    } else {
      let fieldCount = 0;
      for (const address of this.addressListVar) fieldCount += address.getNumberOfFields();
      buffer.vlq(fieldCount);
      for (const address of this.addressListVar) address.serialize(buffer, this.omitSymbolCrc);
    }
    let i = 1;
    for (const value of this.valueList) { buffer.vlq(i); value.serialize(buffer); i++; }
    buffer.u8(0);
    qualifier(buffer);
    if (this.withIntegrityId) buffer.vlq(this.integrityId);
    buffer.u32(0);
    return buffer.length - start;
  }
  setSessionSetupData(sessionId: number, sessionVersion: ValueStruct): void {
    this.sessionId = this.inObjectId = sessionId;
    this.addressList.length = 0;
    this.addressList.push(Ids.ServerSessionVersion);
    this.valueList.length = 0;
    this.valueList.push(sessionVersion);
    this.withIntegrityId = false;
  }
  toString(): string {
    let text = '<SetMultiVariablesRequest>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('SessionId', this.sessionId) + tag('TransportFlags', this.transportFlags)
      + '<RequestSet>' + EOL + tag('InObjectId', this.inObjectId) + tag('ItemCount', this.valueList.length);
    if (this.inObjectId > 0 || this.useRawAddressList) {
      text += tag('ItemAddressCount', this.addressList.length) + '<AddressList>' + EOL;
      for (const id of this.addressList) text += tag('Id', id);
    } else {
      let fieldCount = 0;
      for (const address of this.addressListVar) fieldCount += address.getNumberOfFields();
      text += tag('NumberOfFields', fieldCount) + '<AddressList>' + EOL;
      for (const address of this.addressListVar) text += address.toString();
    }
    text += '</AddressList>' + EOL + '<ValueList>' + EOL;
    for (const value of this.valueList) text += tag('Value', value.toString());
    return text + '</ValueList>' + EOL + '</RequestSet>' + EOL + '</SetMultiVariablesRequest>' + EOL;
  }
}
