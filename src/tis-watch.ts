// Port of S7CommPlusTisWatch.cs. LGPL-3.0-or-later.
import { RuntimeCompatibility } from './compatibility/runtime-compatibility.js';
import { S7CommPlusSubscription } from './subscriptions.js';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
import { emptyByteArray } from './internal/empty-byte-array.js';
import { requireClrArgument, requireClrReference } from './internal/clr-reference.js';
const emptyWatchPoints: readonly S7CommPlusTisWatchPointResult[] = Object.freeze([]);
const emptyValueResults: readonly S7CommPlusTisValueResult[] = Object.freeze([]);
export class S7CommPlusTisWatchRequest {
  requestBlob: Buffer | null = emptyByteArray; triggerBlob: Buffer | null = emptyByteArray;
  jobName: string | null = 'S7pDriver_TisWatchJob'; resultModel: S7CommPlusTisResultModel | null = new S7CommPlusTisResultModel(); lastLifecycleStage: string | null = '';
  clone(): S7CommPlusTisWatchRequest {
    return Object.assign(new S7CommPlusTisWatchRequest(), {
      requestBlob: Buffer.from(this.requestBlob ?? []), triggerBlob: Buffer.from(this.triggerBlob ?? []),
      jobName: isNullOrWhiteSpace(this.jobName) ? 'S7pDriver_TisWatchJob' : this.jobName,
      resultModel: this.resultModel?.clone() ?? new S7CommPlusTisResultModel(), lastLifecycleStage: this.lastLifecycleStage ?? '',
    });
  }
  validate(): void {
    if (!this.requestBlob?.length) throw Object.assign(new TypeError("A TIS watch request blob (2693) is required. (Parameter 'RequestBlob')"), { name: 'ArgumentException', paramName: 'RequestBlob' });
    if (!this.triggerBlob?.length) throw Object.assign(new TypeError("A TIS watch trigger blob (2694) is required. (Parameter 'TriggerBlob')"), { name: 'ArgumentException', paramName: 'TriggerBlob' });
  }
}
export class S7CommPlusTisWatchPointSpec {
  sac = 0; networkId: string | null = ''; uid: string | null = ''; pin: string | null = ''; includeRlo = true;
  readonly values: S7CommPlusTisWatchValueSpec[] = [];
}
export class S7CommPlusTisWatchValueSpec {
  networkId: string | null = ''; uid: string | null = ''; pin: string | null = ''; dataType: string | null = ''; dataAddressBlob: Buffer | null = emptyByteArray;
  byteLength = 1; alignment = 1; needsValidCount = false; invertBool = false; sac = -1;
}
export class S7CommPlusTisResultModel {
  readonly watchPoints: S7CommPlusTisWatchPointModel[] = [];
  clone(): S7CommPlusTisResultModel {
    const clone = new S7CommPlusTisResultModel();
    for (const point of this.watchPoints) clone.watchPoints.push(requireClrReference(point).clone());
    return clone;
  }
}
export class S7CommPlusTisWatchPointModel {
  networkId: string | null = ''; uid: string | null = ''; pin: string | null = ''; rloOffset = -1; readonly values: S7CommPlusTisValueModel[] = [];
  clone(): S7CommPlusTisWatchPointModel {
    const clone = Object.assign(new S7CommPlusTisWatchPointModel(), { networkId: this.networkId ?? '', uid: this.uid ?? '', pin: this.pin ?? '', rloOffset: this.rloOffset });
    for (const value of this.values) clone.values.push(requireClrReference(value).clone());
    return clone;
  }
}
export class S7CommPlusTisValueModel {
  networkId: string | null = ''; uid: string | null = ''; pin: string | null = ''; valueOffset = -1; byteLength = 1; dataType: string | null = '';
  validityOffset = -1; validCountOffset = -1; invertBool = false;
  clone(): S7CommPlusTisValueModel {
    return Object.assign(new S7CommPlusTisValueModel(), { networkId: this.networkId ?? '', uid: this.uid ?? '', pin: this.pin ?? '',
      valueOffset: this.valueOffset, byteLength: this.byteLength, dataType: this.dataType ?? '', validityOffset: this.validityOffset,
      validCountOffset: this.validCountOffset, invertBool: this.invertBool });
  }
}
export class S7CommPlusTisWatchNotificationEventArgs {
  constructor(readonly notification: S7CommPlusTisWatchNotification) { requireClrArgument(notification, 'notification'); }
}
export class S7CommPlusTisWatchNotification {
  readonly rawResult: Buffer; readonly watchPoints: readonly S7CommPlusTisWatchPointResult[];
  constructor(readonly timestamp: bigint, readonly sequenceNumber: number, readonly creditTick: number, readonly jobEnabled: boolean | null,
    readonly notificationCredit: number | null, rawResult: Buffer | null, watchPoints: readonly S7CommPlusTisWatchPointResult[] | null) {
    this.rawResult = rawResult ?? emptyByteArray; this.watchPoints = watchPoints ?? emptyWatchPoints;
  }
}
export class S7CommPlusTisWatchPointResult {
  readonly networkId: string; readonly uid: string; readonly pin: string; readonly values: readonly S7CommPlusTisValueResult[];
  constructor(networkId: string | null, uid: string | null, pin: string | null, readonly rlo: boolean | null,
    readonly rawRloWord: number, readonly executionCount: number, values: readonly S7CommPlusTisValueResult[] | null) {
    this.networkId = networkId ?? ''; this.uid = uid ?? ''; this.pin = pin ?? ''; this.values = values ?? emptyValueResults;
  }
}
export class S7CommPlusTisValueResult {
  readonly networkId: string; readonly uid: string; readonly pin: string; readonly dataType: string; readonly rawValue: Buffer;
  constructor(networkId: string | null, uid: string | null, pin: string | null, dataType: string | null, rawValue: Buffer | null,
    readonly boolValue: boolean | null, readonly validity: number | null, readonly validCount: number | null) {
    this.networkId = networkId ?? ''; this.uid = uid ?? ''; this.pin = pin ?? ''; this.dataType = dataType ?? ''; this.rawValue = rawValue ?? emptyByteArray;
  }
  get displayValue(): string { return this.formatDisplayValue(); }
  private formatDisplayValue(): string {
    if (this.boolValue !== null) return this.boolValue ? 'TRUE' : 'FALSE';
    // The supported names are ASCII. Folding only ASCII preserves C# ordinal
    // comparisons: dotless i and long s must remain unrecognized type names.
    const type = S7CommPlusTisValueResult.extractTypeName(this.dataType).replace(/[a-z]/g, letter => letter.toUpperCase()), bytes = this.rawValue;
    if (!bytes.length) return '';
    if (type === 'LDT' && bytes.length >= 8) {
      return S7CommPlusTisValueResult.formatLdt(S7CommPlusTisValueResult.readUInt64BigEndian(bytes.subarray(0, 8)));
    }
    if (type === 'INT' && bytes.length >= 2) return String(bytes.readInt16BE());
    if (type === 'UINT' && bytes.length >= 2) return String(bytes.readUInt16BE());
    if (type === 'DINT' && bytes.length >= 4) return String(bytes.readInt32BE());
    if (type === 'UDINT' && bytes.length >= 4) return String(bytes.readUInt32BE());
    if (type === 'LINT' && bytes.length >= 8) return String(bytes.readBigInt64BE());
    if (type === 'ULINT' && bytes.length >= 8) return String(bytes.readBigUInt64BE());
    if (type === 'BYTE' || type === 'USINT') return String(bytes[0]);
    if (type === 'SINT') return String(bytes.readInt8());
    return [...bytes].map(byte => byte.toString(16).toUpperCase().padStart(2, '0')).join('-');
  }
  private static readUInt64BigEndian(value: Buffer): bigint { return value.readBigUInt64BE(); }
  private static formatLdt(nanosecondsSinceUnixEpoch: bigint): string {
    try {
      const ticks = nanosecondsSinceUnixEpoch / 100n;
      const date = new Date(Number(ticks / 10000n));
      const remainder = nanosecondsSinceUnixEpoch % 1000000000n;
      const formatted = 'LDT#' + date.toISOString().slice(0, 19).replace('T', '-');
      return remainder === 0n ? formatted : formatted + '.' + remainder.toString().padStart(9, '0').replace(/0+$/, '');
    } catch { return nanosecondsSinceUnixEpoch.toString(); }
  }
  private static extractTypeName(type: string): string {
    if (isNullOrWhiteSpace(type)) return '';
    const decoded = RuntimeCompatibility.replaceOrdinalIgnoreCase(type, '&quot;', '"'), end = decoded.lastIndexOf('"');
    if (end >= 0 && end + 1 < decoded.length) {
      const trailing = decoded.slice(end + 1).replace(/^[ }]+|[ }]+$/g, ''); if (!isNullOrWhiteSpace(trailing)) return trailing;
    }
    if (end > 0) { const start = decoded.lastIndexOf('"', end - 1); if (start >= 0 && end > start) return decoded.slice(start + 1, end); }
    const trimmed = decoded.replace(/^[{} ]+|[{} ]+$/g, ''), split = trimmed.split(/[ .:]/).filter(Boolean);
    return split.length ? split[split.length - 1] : trimmed;
  }
}
export class S7CommPlusTisWatchSubscription extends S7CommPlusSubscription {
  readonly resultModel: S7CommPlusTisResultModel;
  constructor(resultModel: S7CommPlusTisResultModel | null) { super(); this.resultModel = resultModel ?? new S7CommPlusTisResultModel(); }
  publish(notification: S7CommPlusTisWatchNotification | null): void {
    if (notification) this.emit('notificationReceived', new S7CommPlusTisWatchNotificationEventArgs(notification));
  }
}
