// Port of S7CommPlusException.cs. LGPL-3.0-or-later.
import { S7CommPlusSecurityMode } from './security.js';
import { S7Consts } from './net/errors.js';
/** Error exposed by the compact native API for PLC return values. */
export class S7CommPlusError extends Error {
  constructor(message: string, readonly operation: string, readonly endpoint: string, readonly code?: bigint, options?: ErrorOptions) {
    super(message, options); this.name = 'S7CommPlusError';
  }
}
export class S7CommPlusException extends Error {
  constructor(readonly operation: string | null, readonly endpoint: string, readonly errorCode: number,
    readonly isTransient: boolean, message: string, innerException?: Error | null) {
    super(message, innerException ? { cause: innerException } : undefined);
    this.name = new.target.name;
  }
}
export class S7CommPlusMetadataUnavailableException extends S7CommPlusException {
  constructor(operation: string | null, endpoint: string, message: string) {
    super(operation, endpoint, S7Consts.errS7CommPlusMetadataUnavailable, false, message);
  }
}
export class S7CommPlusConnectionException extends S7CommPlusException {}
export class S7CommPlusTisWatchUnavailableException extends S7CommPlusException {}
export class S7CommPlusLegitimationException extends S7CommPlusException {}
export class S7CommPlusTimeoutException extends S7CommPlusException {
  constructor(operation: string, endpoint: string, errorCode: number, message: string, innerException?: Error | null) {
    super(operation, endpoint, errorCode, true, message, innerException);
  }
}
export class S7CommPlusWriteDisabledException extends S7CommPlusException {
  constructor(endpoint: string) {
    super('Write', endpoint, S7Consts.errCliAccessDenied, false, 'Writes are disabled. Set S7CommPlusClientOptions.WriteEnabled to true to allow write operations.');
  }
}
export class S7CommPlusUnsupportedSecurityModeException extends S7CommPlusException {
  constructor(readonly securityMode: S7CommPlusSecurityMode, endpoint: string, message: string) {
    super('Connect', endpoint, S7Consts.errCliFunctionNotImplemented, false, message);
  }
}
