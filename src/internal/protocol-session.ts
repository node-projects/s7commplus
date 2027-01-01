// Port of Internal/IS7CommPlusProtocolSession.cs. LGPL-3.0-or-later.
import type { Reader } from '../binary.js';
import type { IS7pRequest } from '../core/basic-requests.js';
import type { IS7pResponse } from '../core/multi-variable-responses.js';
import type { Notification } from '../core/notification.js';

/** Async I/O replaces blocking C# calls; out parameters are named result fields. */
export interface IS7CommPlusProtocolSession {
  lastError: number;
  readonly readTimeout: number;
  readonly sessionId: number;
  readonly sessionId2: number;
  readonly isPlaintextSession: boolean;
  readonly receivedPdu: Reader;
  sendFunction(request: IS7pRequest): Promise<number>;
  sendFunctionAndWait(request: IS7pRequest): Promise<number>;
  waitForPdu(timeoutMilliseconds: number): Promise<void>;
  waitForNotification(subscriptionObjectId: number, timeoutMilliseconds: number): Promise<{ result: number; notification: Notification | null }>;
  checkResponse(request: IS7pRequest, response: IS7pResponse | null): number;
  deleteObject(objectId: number): Promise<number>;
  disconnectTransport(): Promise<void>;
  clearSessionIds(): void;
}
