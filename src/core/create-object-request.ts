// Port of Core/CreateObjectRequest.cs. LGPL-3.0-or-later.
import { RuntimeCompatibility } from '../compatibility/runtime-compatibility.js';
import { EOL, hostname, userInfo } from 'node:os';
import { Writer } from '../binary.js';
import { Functioncode, Ids } from '../constants.js';
import { header } from '../protocol.js';
import { PObject } from './p-object.js';
import { PValue } from './p-value.js';
import { ValueUDInt, ValueRID, ValueWString } from './primitive-values.js';
import type { IS7pRequest } from './basic-requests.js';

import { LegacyServerSessionRole, S7CommPlusProtocolConstants } from '../internal/protocol-constants.js';
export { LegacyServerSessionRole } from '../internal/protocol-constants.js';

export class CreateObjectRequest implements IS7pRequest {
  transportFlags: number = S7CommPlusProtocolConstants.createObjectTransportFlags;
  requestId = 0;
  requestValue!: PValue;
  requestObject!: PObject;
  sessionId = 0;
  integrityId = 0;
  readonly functionCode = Functioncode.CreateObject;
  constructor(public protocolVersion: number, public sequenceNumber: number, public withIntegrityId: boolean) {}
  setRequestIdValue(requestId: number, requestValue: PValue): void { this.requestId = requestId; this.requestValue = requestValue; }
  setRequestObject(requestObject: PObject): void { this.requestObject = requestObject; }
  setNullServerSessionData(): void {
    this.transportFlags = S7CommPlusProtocolConstants.createObjectTransportFlags;
    this.requestId = Ids.ObjectServerSessionContainer;
    this.requestValue = new ValueUDInt(0);
    this.requestObject = new PObject(Ids.GetNewRIDOnServer, Ids.ClassServerSession, Ids.None);
    this.requestObject.addAttribute(Ids.ServerSessionClientRID, new ValueRID(0x80c3c901));
    this.requestObject.addObject(new PObject(Ids.GetNewRIDOnServer, Ids.ClassSubscriptions, Ids.None));
  }
  setTiaServerSessionData(role: LegacyServerSessionRole): void {
    this.transportFlags = 0x36;
    this.requestId = Ids.ObjectServerSessionContainer;
    this.requestValue = new ValueUDInt(0);
    const clientRid = CreateObjectRequest.createClientRid(), host = CreateObjectRequest.getHostName(), user = CreateObjectRequest.getUserName();
    const clientName = `${host}_${clientRid.toString(16).toUpperCase().padStart(8, '0')}_1600.1.115.1`;
    this.requestObject = new PObject(Ids.GetNewRIDOnServer, Ids.ClassServerSession, Ids.None);
    this.requestObject.addAttribute(Ids.ObjectVariableTypeName, new ValueWString(clientName));
    this.requestObject.addAttribute(Ids.ServerSessionClientConnectionId, new ValueWString('1:::6.0::S7CommPlusDriver.TCPIP.1'));
    this.requestObject.addAttribute(Ids.ServerSessionUser, new ValueWString(user));
    this.requestObject.addAttribute(Ids.ServerSessionApplication, new ValueWString(''));
    this.requestObject.addAttribute(Ids.ServerSessionHost, new ValueWString(host));
    this.requestObject.addAttribute(Ids.ServerSessionRole, new ValueUDInt(role));
    this.requestObject.addAttribute(Ids.ServerSessionClientRID, new ValueRID(clientRid));
    this.requestObject.addAttribute(Ids.ServerSessionComment, new ValueWString(''));
    const subscriptions = new PObject(Ids.GetNewRIDOnServer, Ids.ClassSubscriptions, Ids.None);
    subscriptions.addAttribute(Ids.ObjectVariableTypeName, new ValueWString('SubscriptionContainer'));
    this.requestObject.addObject(subscriptions);
  }
  private static createClientRid(): number {
    const bytes = Buffer.alloc(4); RuntimeCompatibility.fillRandom(bytes);
    return bytes.readUInt32LE() || 1;
  }
  private static getHostName(): string {
    try { const host = hostname(); return host.trim() ? host : 'S7CommPlusDriver'; }
    catch { return 'S7CommPlusDriver'; }
  }
  private static getUserName(): string {
    try { const user = userInfo().username; return user.trim() ? user : '---'; }
    catch { return '---'; }
  }
  getProtocolVersion(): number { return this.protocolVersion; }
  serialize(buffer: Writer): number {
    const start = buffer.length;
    buffer.bytes(header(this.functionCode, this.sequenceNumber, this.sessionId, this.transportFlags).build());
    buffer.u32(this.requestId);
    this.requestValue.serialize(buffer);
    buffer.u32(0);
    if (this.withIntegrityId) buffer.vlq(this.integrityId);
    this.requestObject.serialize(buffer);
    buffer.u32(0);
    return buffer.length - start;
  }
  toString(): string {
    const tag = (name: string, value: unknown) => `<${name}>${value}</${name}>` + EOL;
    return '<CreateObjectRequest>' + EOL + tag('ProtocolVersion', this.protocolVersion) + tag('SequenceNumber', this.sequenceNumber)
      + tag('SessionId', this.sessionId) + tag('TransportFlags', this.transportFlags) + '<RequestSet>' + EOL
      + tag('RequestId', this.requestId) + tag('RequestValue', this.requestValue.toString()) + tag('RequestObject', this.requestObject.toString())
      + '</RequestSet>' + EOL + '</CreateObjectRequest>' + EOL;
  }
}
