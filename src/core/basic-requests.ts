// Generated from C# Core request classes. Copyright (C) Thomas Wiens and DotNetProjects. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { Writer } from '../binary.js';
import { Opcode, Functioncode, Datatype } from '../constants.js';
import { qualifier } from '../protocol.js';
import type { PValue } from './p-value.js';
import type { IS7pSerialize } from './serialize.js';
export interface IS7pRequest extends IS7pSerialize {
  sessionId: number; protocolVersion: number; readonly functionCode: number;
  sequenceNumber: number; integrityId: number; withIntegrityId: boolean;
  serialize(buffer: Writer): number;
}

export class InitSslRequest implements IS7pRequest {
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = false;
  private transportFlags = 0x30;
  readonly functionCode = Functioncode.InitSsl;
  
  constructor(public protocolVersion: number, seqNum: number, sessionId: number) {
    this.sequenceNumber = seqNum; this.sessionId = sessionId;
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number { const start = buffer.length;
            buffer.u8(Opcode.Request);
            buffer.u16(0);                               // Reserved
            buffer.u16(this.functionCode);
            buffer.u16(0);                               // Reserved
            buffer.u16(this.sequenceNumber);
            buffer.u32(this.sessionId);
            buffer.u8(this.transportFlags);

            // Fill?
            buffer.u32(0);

            return buffer.length - start; }
  toString(): string { let s = "";
            s += "<InitSslRequest>" + EOL;
            s += "<ProtocolVersion>" + String(this.protocolVersion) + "</ProtocolVersion>" + EOL;
            s += "<SequenceNumber>" + String(this.sequenceNumber) + "</SequenceNumber>" + EOL;
            s += "<SessionId>" + String(this.sessionId) + "</SessionId>" + EOL;
            s += "<TransportFlags>" + String(this.transportFlags) + "</TransportFlags>" + EOL;
            s += "</InitSslRequest>" + EOL;
            return s; }
}

export class DeleteObjectRequest implements IS7pRequest {
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  private transportFlags = 0x34;
  readonly functionCode = Functioncode.DeleteObject;
  deleteObjectId = 0;
  constructor(public protocolVersion: number) {
    
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number { const start = buffer.length;
            buffer.u8(Opcode.Request);
            buffer.u16(0);
            buffer.u16(this.functionCode);
            buffer.u16(0);
            buffer.u16(this.sequenceNumber);
            buffer.u32(this.sessionId);
            buffer.u8(this.transportFlags);

            buffer.u32(this.deleteObjectId);
            buffer.u8(0x00);

            qualifier(buffer);

            if (this.withIntegrityId)
            {
                buffer.vlq(this.integrityId);
            }

            // Fill?
            buffer.u32(0);
            return buffer.length - start; }
  toString(): string { let s = "";
            s += "<DeleteObjectRequest>" + EOL;
            s += "<ProtocolVersion>" + String(this.protocolVersion) + "</ProtocolVersion>" + EOL;
            s += "<SequenceNumber>" + String(this.sequenceNumber) + "</SequenceNumber>" + EOL;
            s += "<SessionId>" + String(this.sessionId) + "</SessionId>" + EOL;
            s += "<TransportFlags>" + String(this.transportFlags) + "</TransportFlags>" + EOL;
            s += "<RequestSet>" + EOL;
            s += "<DeleteObjectId>" + String(this.deleteObjectId) + "</DeleteObjectId>" + EOL;
            s += "</RequestSet>" + EOL;
            s += "</DeleteObjectRequest>" + EOL;
            return s; }
}

export class GetVariableRequest implements IS7pRequest {
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  transportFlags = 0x34;
  readonly functionCode = Functioncode.GetVariable;
  inObjectId = 0;
  address = 0;
  constructor(public protocolVersion: number) {
    
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number { const start = buffer.length;
            buffer.u8(Opcode.Request);
            buffer.u16(0);
            buffer.u16(this.functionCode);
            buffer.u16(0);
            buffer.u16(this.sequenceNumber);
            buffer.u32(this.sessionId);
            buffer.u8(this.transportFlags);

            buffer.u32(this.inObjectId);
            buffer.vlq(1);
            buffer.vlq(this.address);

            qualifier(buffer);
            buffer.u8(0x00);

            if (this.withIntegrityId)
            {
                buffer.vlq(this.integrityId);
            }

            buffer.u32(0);

            return buffer.length - start; }
  toString(): string { let s = "";
            s += "<GetVariableRequest>" + EOL;
            s += "<ProtocolVersion>" + String(this.protocolVersion) + "</ProtocolVersion>" + EOL;
            s += "<SequenceNumber>" + String(this.sequenceNumber) + "</SequenceNumber>" + EOL;
            s += "<SessionId>" + String(this.sessionId) + "</SessionId>" + EOL;
            s += "<TransportFlags>" + String(this.transportFlags) + "</TransportFlags>" + EOL;
            s += "<RequestSet>" + EOL;
            s += "<InObjectId>" + String(this.inObjectId) + "</InObjectId>" + EOL;
            s += "<AddressList>" + EOL;
            s += "<Id>" + String(this.address) + "</Id>" + EOL;
            s += "</AddressList>" + EOL;
            s += "</RequestSet>" + EOL;
            s += "</GetVariableRequest>" + EOL;
            return s; }
}

export class GetVarSubstreamedRequest implements IS7pRequest {
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  transportFlags = 0x34;
  readonly functionCode = Functioncode.GetVarSubStreamed;
  inObjectId = 0;
  address = 0;
  constructor(public protocolVersion: number) {
    
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number { const start = buffer.length;
            buffer.u8(Opcode.Request);
            buffer.u16(0);                               // Reserved
            buffer.u16(this.functionCode);
            buffer.u16(0);                               // Reserved
            buffer.u16(this.sequenceNumber);
            buffer.u32(this.sessionId);
            buffer.u8(this.transportFlags);

            // Request set
            buffer.u32(this.inObjectId);
            buffer.u8(0x20);
            buffer.u8(Datatype.UDInt);
            buffer.u8(1); // Array size
            buffer.vlq(this.address);

            qualifier(buffer);
            // 2 Bytes unknown, decoded by the Wireshark S7CommPlus dissector as
            // getvarsubstr.req_unknown1. Captured legacy V3 traffic uses 0x0001.
            buffer.u16(0x0001);

            if (this.withIntegrityId)
            {
                buffer.vlq(this.integrityId);
            }

            // Fill?
            buffer.u32(0);
            if (this.protocolVersion == 3)
            {
                buffer.u8(0);
            }

            return buffer.length - start; }
  toString(): string { let s = "";
            s += "<GetVarSubstreamedRequest>" + EOL;
            s += "<ProtocolVersion>" + String(this.protocolVersion) + "</ProtocolVersion>" + EOL;
            s += "<SequenceNumber>" + String(this.sequenceNumber) + "</SequenceNumber>" + EOL;
            s += "<SessionId>" + String(this.sessionId) + "</SessionId>" + EOL;
            s += "<TransportFlags>" + String(this.transportFlags) + "</TransportFlags>" + EOL;
            s += "<RequestSet>" + EOL;
            s += "<InObjectId>" + String(this.inObjectId) + "</InObjectId>" + EOL;
            s += "<AddressList>" + EOL;
            s += "<Id>" + String(this.address) + "</Id>" + EOL;
            s += "</AddressList>" + EOL;
            s += "<ValueList>" + EOL;
            s += "</ValueList>" + EOL;
            s += "</RequestSet>" + EOL;
            s += "</GetVarSubstreamedRequest>" + EOL;
            return s; }
}

export class SetVariableRequest implements IS7pRequest {
  sessionId = 0;
  sequenceNumber = 0;
  integrityId = 0;
  withIntegrityId = true;
  transportFlags = 0x34;
  readonly functionCode = Functioncode.SetVariable;
  inObjectId = 0;
  address = 0;
  value!: PValue;
  constructor(public protocolVersion: number) {
    
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number { const start = buffer.length;
            buffer.u8(Opcode.Request);
            buffer.u16(0);                               // Reserved
            buffer.u16(this.functionCode);
            buffer.u16(0);                               // Reserved
            buffer.u16(this.sequenceNumber);
            buffer.u32(this.sessionId);
            buffer.u8(this.transportFlags);

            // Request set
            buffer.u32(this.inObjectId);
            buffer.vlq(1); // Always 1 (?)
            buffer.vlq(this.address);
            this.value.serialize(buffer);

            qualifier(buffer);
            // 1 Byte unknown
            buffer.u8(0x00);

            if (this.withIntegrityId)
            {
                buffer.vlq(this.integrityId);
            }

            // Fill?
            buffer.u32(0);

            return buffer.length - start; }
  toString(): string { let s = "";
            s += "<SetVariableRequest>" + EOL;
            s += "<ProtocolVersion>" + String(this.protocolVersion) + "</ProtocolVersion>" + EOL;
            s += "<SequenceNumber>" + String(this.sequenceNumber) + "</SequenceNumber>" + EOL;
            s += "<SessionId>" + String(this.sessionId) + "</SessionId>" + EOL;
            s += "<TransportFlags>" + String(this.transportFlags) + "</TransportFlags>" + EOL;
            s += "<RequestSet>" + EOL;
            s += "<InObjectId>" + String(this.inObjectId) + "</InObjectId>" + EOL;
            s += "<AddressList>" + EOL;
            s += "<Id>" + String(this.address) + "</Id>" + EOL;
            s += "</AddressList>" + EOL;
            s += "<ValueList>" + EOL;
            s += "<Value>" + String(this.value) + "</Value>" + EOL;
            s += "</ValueList>" + EOL;
            s += "</RequestSet>" + EOL;
            s += "</SetVariableRequest>" + EOL;
            return s; }
}
