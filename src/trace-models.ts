// Port of S7CommPlusTraceModels.cs. LGPL-3.0-or-later.
import { emptyByteArray } from './internal/empty-byte-array.js';
import { requireClrArgument } from './internal/clr-reference.js';
import { isNullOrWhiteSpace } from './internal/string-compatibility.js';
export class S7CommPlusTraceQueryOptions { includeResultData = false; }
export enum S7CommPlusTraceState { Unknown, Inactive, WaitingForTrigger, Recording, Completed, Saving, Faulted, Deleted }
/** Date/time fields use exact CLR ticks, matching the other native driver models. */
export class S7CommPlusTraceReference {
  constructor(readonly persistentId: string, readonly name: string, readonly objectId: number, readonly creationTimestamp: bigint | null = null) {
    for (const [value, parameter, message] of [[persistentId, 'persistentId', 'Persistent trace ID is required.'], [name, 'name', 'Trace name is required.']])
      if (isNullOrWhiteSpace(value)) throw Object.assign(new TypeError(`${message} (Parameter '${parameter}')`), { name: 'ArgumentException', paramName: parameter });
  }
  equals(other: unknown): boolean { return other instanceof S7CommPlusTraceReference && other.persistentId === this.persistentId; }
  getHashCode(): number { let hash = 2166136261; for (let i = 0; i < this.persistentId.length; i++) hash = Math.imul(hash ^ this.persistentId.charCodeAt(i), 16777619); return hash | 0; }
  toString(): string { return `${this.name} (${this.persistentId})`; }
}
export class S7CommPlusInstalledTrace {
  readonly rawRequest: Buffer; readonly rawTrigger: Buffer; readonly rawInterpretation: Buffer;
  readonly rawResult: Buffer; readonly rawLargeBuffer: Buffer; readonly rawClientData: Buffer;
  constructor(readonly reference: S7CommPlusTraceReference, readonly state: S7CommPlusTraceState,
    rawRequest: Buffer | null, rawTrigger: Buffer | null, rawInterpretation: Buffer | null,
    rawResult: Buffer | null = null, rawLargeBuffer: Buffer | null = null, rawClientData: Buffer | null = null,
    readonly enabled: boolean | null = null, readonly resultDataIncluded = false, readonly allocatedBufferSize: number | null = null,
    readonly classId = 0, readonly classFlags = 0, readonly attributeId = 0, readonly continuingJob: boolean | null = null) {
    requireClrArgument(reference, 'reference');
    this.rawRequest = rawRequest ?? emptyByteArray; this.rawTrigger = rawTrigger ?? emptyByteArray; this.rawInterpretation = rawInterpretation ?? emptyByteArray;
    this.rawResult = rawResult ?? emptyByteArray; this.rawLargeBuffer = rawLargeBuffer ?? emptyByteArray; this.rawClientData = rawClientData ?? emptyByteArray;
  }
  get hasResultData(): boolean { return this.rawResult.length !== 0 || this.rawLargeBuffer.length !== 0; }
}
export class S7CommPlusStoredTraceMeasurement {
  readonly name: string; readonly request: Buffer; readonly trigger: Buffer; readonly interpretation: Buffer; readonly result: Buffer; readonly largeBuffer: Buffer;
  constructor(readonly objectId: number, name: string | null, readonly activationTime: bigint | null, readonly savingTime: bigint | null,
    readonly sequenceNumber: number | null, readonly allocatedBufferSize: number | null,
    request: Buffer | null, trigger: Buffer | null, interpretation: Buffer | null, result: Buffer | null, largeBuffer: Buffer | null) {
    this.name = name ?? ''; this.request = request ?? emptyByteArray; this.trigger = trigger ?? emptyByteArray;
    this.interpretation = interpretation ?? emptyByteArray; this.result = result ?? emptyByteArray; this.largeBuffer = largeBuffer ?? emptyByteArray;
  }
}
