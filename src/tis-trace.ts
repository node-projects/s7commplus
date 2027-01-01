import { S7CommPlusTraceReference } from './trace-models.js';
// Port of S7CommPlusTisTrace.cs. LGPL-3.0-or-later.
import { S7CommPlusSubscription } from './subscriptions.js';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
import { emptyByteArray } from './internal/empty-byte-array.js';
import { requireClrArgument } from './internal/clr-reference.js';
export class S7CommPlusTisTraceRequest {
  requestBlob: Buffer | null = emptyByteArray;
  triggerBlob: Buffer | null = emptyByteArray;
  interpretationBlob: Buffer | null = emptyByteArray;
  largeBufferSizeUsed = 0;
  useContinuingJob = true;
  activateOnCreate = true;
  clientData: Buffer | null = null;
  jobName: string | null = 'S7pDriver_TisTraceJob';
  lastLifecycleStage: string | null = '';
  clone(): S7CommPlusTisTraceRequest {
    return Object.assign(new S7CommPlusTisTraceRequest(), {
      requestBlob: Buffer.from(this.requestBlob ?? []), triggerBlob: Buffer.from(this.triggerBlob ?? []),
      interpretationBlob: Buffer.from(this.interpretationBlob ?? []), clientData: this.clientData == null ? null : Buffer.from(this.clientData),
      largeBufferSizeUsed: this.largeBufferSizeUsed, useContinuingJob: this.useContinuingJob,
      activateOnCreate: this.activateOnCreate,
      jobName: isNullOrWhiteSpace(this.jobName) ? 'S7pDriver_TisTraceJob' : this.jobName, lastLifecycleStage: this.lastLifecycleStage ?? '' });
  }
  validate(): void {
    if (!this.requestBlob?.length) throw Object.assign(new TypeError("A TIS trace request blob (2693) is required. (Parameter 'RequestBlob')"), { name: 'ArgumentException', paramName: 'RequestBlob' });
    if (!this.triggerBlob?.length) throw Object.assign(new TypeError("A TIS trace trigger blob (2694) is required. (Parameter 'TriggerBlob')"), { name: 'ArgumentException', paramName: 'TriggerBlob' });
    if (!this.interpretationBlob?.length) throw Object.assign(new TypeError("A TIS trace interpretation blob (8140) is required. (Parameter 'InterpretationBlob')"), { name: 'ArgumentException', paramName: 'InterpretationBlob' });
  }
}
export class S7CommPlusTisTraceNotification {
  get isCompleted(): boolean { return S7CommPlusTisTraceResultStatus.isCompleted(this.rawResult); }
  get hasResultData(): boolean { return this.rawResult.length !== 0 || this.rawLargeBuffer.length !== 0; }
  readonly rawResult: Buffer; readonly rawLargeBuffer: Buffer;
  constructor(readonly timestamp: bigint, readonly sequenceNumber: number, readonly creditTick: number,
    readonly jobEnabled: boolean | null, readonly notificationCredit: number | null, rawResult: Buffer | null, rawLargeBuffer: Buffer | null) {
    this.rawResult = rawResult ?? emptyByteArray; this.rawLargeBuffer = rawLargeBuffer ?? emptyByteArray;
  }
}
export class S7CommPlusTisTraceNotificationEventArgs {
  constructor(readonly notification: S7CommPlusTisTraceNotification) { requireClrArgument(notification, 'notification'); }
}
export class S7CommPlusTisTraceSubscription extends S7CommPlusSubscription {
  private reference: S7CommPlusTraceReference;
  private latest: S7CommPlusTisTraceNotification | null = null;
  constructor(traceReference: S7CommPlusTraceReference) { super(); this.reference = requireClrArgument(traceReference, 'traceReference'); }
  get traceReference(): S7CommPlusTraceReference { return this.reference; }
  get latestResult(): S7CommPlusTisTraceNotification | null { return this.latest; }
  updateTraceReference(traceReference: S7CommPlusTraceReference): void { this.reference = requireClrArgument(traceReference, 'traceReference'); }
  publish(notification: S7CommPlusTisTraceNotification | null): void {
    if (notification?.isCompleted) this.latest = notification;
    if (notification) this.emit('notificationReceived', new S7CommPlusTisTraceNotificationEventArgs(notification));
  }
}

export class S7CommPlusTisTraceResultStatus {
  static isCompleted(rawResult: Uint8Array | null): boolean {
    return rawResult != null && rawResult.length > 18 && rawResult[0] === 0x0c && rawResult[16] !== 0 && rawResult[17] !== 0 && rawResult[18] !== 0;
  }
}
