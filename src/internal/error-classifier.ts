// Port of Internal/S7CommPlusErrorClassifier.cs. LGPL-3.0-or-later.
import { S7Consts, errorText } from '../net/errors.js';
import { S7CommPlusException, S7CommPlusLegitimationException, S7CommPlusTisWatchUnavailableException, S7CommPlusConnectionException, S7CommPlusMetadataUnavailableException } from '../exceptions.js';

export class S7CommPlusErrorClassifier {
  static createException(operation: string | null, endpoint: string, errorCode: number, detail?: string | null): S7CommPlusException {
    let message = `${operation ?? ''} failed for PLC ${endpoint}: ${errorText(errorCode)}.`;
    const trimmed = detail?.replace(/^[\u0009-\u000d\u0085\p{Z}]+|[\u0009-\u000d\u0085\p{Z}]+$/gu, '');
    if (trimmed) message += ' ' + trimmed;
    return this.createTypedException(operation, endpoint, errorCode, message);
  }
  private static createTypedException(operation: string | null, endpoint: string, errorCode: number, message: string): S7CommPlusException {
    if (errorCode === S7Consts.errS7CommPlusMetadataUnavailable)
      return new S7CommPlusMetadataUnavailableException(operation, endpoint, message);
    if (operation === 'Legitimate' || errorCode === S7Consts.errCliNeedPassword
      || errorCode === S7Consts.errCliInvalidPassword || errorCode === S7Consts.errCliAccessDenied) {
      message += ' Check the CPU access protection and the configured username/password and permissions. Reconnecting with unchanged credentials will not resolve an access rejection.';
      return new S7CommPlusLegitimationException(operation, endpoint, errorCode, this.isTransient(errorCode), message);
    }
    if (this.isTisWatchCreateRejection(operation, errorCode)) {
      message += ' The PLC rejected opening the TIS online block view. Known causes are a block/view that is already watched by TIA or a stale CPU-side watch job; for FBs it can also mean the trigger needs a more specific instance/call path.';
      return new S7CommPlusTisWatchUnavailableException(operation, endpoint, errorCode, this.isTransient(errorCode), message);
    }
    return new S7CommPlusConnectionException(operation, endpoint, errorCode, this.isTransient(errorCode), message);
  }
  private static isTisWatchCreateRejection(operation: string | null, errorCode: number): boolean {
    return errorCode === S7Consts.errCliInvalidParams && operation !== null
      && operation.includes('CreateTisWatchSubscription') && operation.includes('create TIS watch job');
  }
  static isTransient(errorCode: number): boolean {
    return errorCode === S7Consts.errTCPConnectionTimeout || errorCode === S7Consts.errTCPConnectionFailed
      || errorCode === S7Consts.errTCPReceiveTimeout || errorCode === S7Consts.errTCPDataReceive
      || errorCode === S7Consts.errTCPSendTimeout || errorCode === S7Consts.errTCPDataSend
      || errorCode === S7Consts.errTCPConnectionReset || errorCode === S7Consts.errTCPNotConnected
      || errorCode === S7Consts.errTCPUnreachableHost || errorCode === S7Consts.errCliJobTimeout
      || errorCode === S7Consts.errOpenSSL || errorCode === S7Consts.errS7CommPlusDigestMismatch;
  }
  static isConnectionDefinitelyClosed(errorCode: number): boolean {
    return errorCode === S7Consts.errTCPNotConnected || errorCode === S7Consts.errTCPConnectionReset || this.isIsoInvalidPdu(errorCode);
  }
  private static isIsoInvalidPdu(errorCode: number): boolean { return errorCode >= S7Consts.errIsoInvalidPDU && errorCode <= S7Consts.errIsoInvalidPDU12; }
}
