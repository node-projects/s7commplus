// Port of Core/GetMultiVariablesResponse.cs and SetMultiVariablesResponse.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { defineClrDictionaryField, addClrDictionaryEntry } from '../internal/clr-dictionary-map.js';
import { requireClrReference } from '../internal/clr-reference.js';
import { S7p } from './s7p.js';
import { Reader } from '../binary.js';
import { Opcode, Functioncode } from '../constants.js';
import { PValue } from './p-value.js';
import './primitive-values.js';
import './descriptor-values.js';
import './time-values.js';
import './blob-values.js';
import './struct-values.js';

export interface IS7pResponse {
  protocolVersion: number;
  readonly functionCode: number;
  sequenceNumber: number;
  integrityId: number;
  withIntegrityId: boolean;
}

function responseVersion(pdu: Reader, expectedFunction: number): number | null {
  const version = S7p.decodeByte(pdu).value, opcode = S7p.decodeByte(pdu).value;
  if (opcode !== Opcode.Response) return null;
  S7p.decodeUInt16(pdu);
  const fn = S7p.decodeUInt16(pdu).value;
  S7p.decodeUInt16(pdu);
  return fn === expectedFunction ? version : null;
}
const tag = (name: string, value: unknown): string => `<${name}>${value}</${name}>` + EOL;
function errorList(errors: Map<number, bigint>): string {
  let text = '<ErrorValueList>' + EOL;
  for (const [item, value] of requireClrReference(errors))
    text += '<ErrorValue>' + EOL + tag('ItemNr', item) + tag('ReturnValue', value) + '</ErrorValue>' + EOL;
  return text + '</ErrorValueList>' + EOL;
}

export class GetMultiVariablesResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  declare values: Map<number, PValue>;
  declare errorValues: Map<number, bigint>;
  readonly functionCode = Functioncode.GetMultiVariables;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  constructor(public protocolVersion: number, expectedValueCount = 0) {
    // JS Map has no initial-capacity argument, but preserve C# input validation.
    if (!Number.isInteger(expectedValueCount) || expectedValueCount < 0 || expectedValueCount > 0x7fffffff)
      throw new RangeError('expectedValueCount');
    defineClrDictionaryField<number, PValue>(this, 'values');
    defineClrDictionaryField<number, bigint>(this, 'errorValues');
  }
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    let valueBytes = 0;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value;
    this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    requireClrReference(this.errorValues).clear();
    for (let item = buffer.count(); item > 0; item = buffer.count()) {
      const valueStart = buffer.offset;
      const value = PValue.deserialize(buffer);
      valueBytes += buffer.offset - valueStart;
      addClrDictionaryEntry(this.values, item, value);
    }
    for (let item = buffer.count(); item > 0; item = buffer.count()) {
      const value = buffer.vlq(64);
      addClrDictionaryEntry(this.errorValues, item, value);
    }
    this.integrityId = buffer.count();
    // Preserve the C# return counter, which excludes PValue.Deserialize bytes.
    // Reader.offset gives the actual consumed length.
    return buffer.offset - start - valueBytes;
  }
  toString(): string {
    let text = '<GetMultiVariablesResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + '<ValueList>' + EOL;
    for (const [item, value] of requireClrReference(this.values))
      text += '<Value>' + EOL + tag('ItemNr', item) + requireClrReference(value).toString() + '</Value>' + EOL;
    return text + '</ValueList>' + EOL + errorList(this.errorValues) + '</ResponseSet>' + EOL
      + tag('IntegrityId', this.integrityId) + '</GetMultiVariablesResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader, expectedValueCount = 0): GetMultiVariablesResponse | null {
    const version = responseVersion(pdu, Functioncode.GetMultiVariables);
    if (version === null) return null;
    const response = new GetMultiVariablesResponse(version, expectedValueCount);
    response.deserialize(pdu);
    return response;
  }
}

export class SetMultiVariablesResponse implements IS7pResponse {
  transportFlags = 0;
  returnValue = 0n;
  declare errorValues: Map<number, bigint>;
  readonly functionCode = Functioncode.SetMultiVariables;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  constructor(public protocolVersion: number) {
    defineClrDictionaryField<number, bigint>(this, 'errorValues');
  }
  deserialize(buffer: Reader): number {
    const start = buffer.offset;
    this.sequenceNumber = S7p.decodeUInt16(buffer).value;
    this.transportFlags = S7p.decodeByte(buffer).value;
    this.returnValue = buffer.vlq(64);
    requireClrReference(this.errorValues).clear();
    for (let item = buffer.count(); item > 0; item = buffer.count()) {
      const value = buffer.vlq(64);
      addClrDictionaryEntry(this.errorValues, item, value);
    }
    this.integrityId = buffer.count();
    return buffer.offset - start;
  }
  toString(): string {
    return '<SetMultiVariablesResponse>' + EOL + tag('ProtocolVersion', this.protocolVersion)
      + tag('SequenceNumber', this.sequenceNumber) + tag('TransportFlags', this.transportFlags)
      + '<ResponseSet>' + EOL + tag('ReturnValue', this.returnValue) + errorList(this.errorValues)
      + '</ResponseSet>' + EOL + tag('IntegrityId', this.integrityId) + '</SetMultiVariablesResponse>' + EOL;
  }
  static deserializeFromPdu(pdu: Reader): SetMultiVariablesResponse | null {
    const version = responseVersion(pdu, Functioncode.SetMultiVariables);
    if (version === null) return null;
    const response = new SetMultiVariablesResponse(version);
    response.deserialize(pdu);
    return response;
  }
}
