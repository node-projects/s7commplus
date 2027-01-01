// Port of ProtocolSessionAdapter in S7CommPlusProtocolSession.Session.cs.
// LGPL-3.0-or-later. Native I/O is asynchronous; state remains owned by the connection.
import type { S7CommPlusProtocolSession } from './native-protocol-session.js';
import type { IS7CommPlusProtocolSession } from './protocol-session.js';
import type { IS7pRequest } from '../core/basic-requests.js';
import type { IS7pResponse } from '../core/multi-variable-responses.js';

export class ProtocolSessionAdapter implements IS7CommPlusProtocolSession {
  constructor(private readonly connection: S7CommPlusProtocolSession) {}
  get lastError(): number { return this.connection.lastError; }
  set lastError(value: number) { this.connection.lastError = value; }
  get readTimeout(): number { return this.connection.readTimeout; }
  get sessionId(): number { return this.connection.sessionId; }
  get sessionId2(): number { return this.connection.sessionId2; }
  get isPlaintextSession(): boolean { return this.connection.isPlaintextSession; }
  get receivedPdu() { return this.connection.receivedPdu; }
  sendFunction(request: IS7pRequest) { return this.connection.sendFunction(request); }
  sendFunctionAndWait(request: IS7pRequest) { return this.connection.sendFunctionAndWait(request); }
  waitForPdu(timeoutMilliseconds: number) { return this.connection.waitForPdu(timeoutMilliseconds); }
  waitForNotification(subscriptionObjectId: number, timeoutMilliseconds: number) {
    return this.connection.waitForNotification(subscriptionObjectId, timeoutMilliseconds);
  }
  checkResponse(request: IS7pRequest, response: IS7pResponse | null): number {
    return this.connection.checkResponse(request, response);
  }
  deleteObject(objectId: number) { return this.connection.deleteObject(objectId); }
  async disconnectTransport(): Promise<void> { this.connection.disconnectProtocolTransport(); }
  clearSessionIds(): void { this.connection.clearSessionIds(); }
}
