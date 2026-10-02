// Port of S7CommPlusCpuState/CpuOperatingState/CpuCycleTime/CpuMemoryUsage.cs. LGPL-3.0-or-later.
export enum S7CommPlusCpuOperatingState { Unknown, NotSupported, Stop, Startup, Run, Halt, Defective }
export class S7CommPlusCpuState {
  constructor(readonly rawOperatingState: number, readonly operatingState: S7CommPlusCpuOperatingState,
    readonly rawStateSwitch: number | null = null, readonly stateSwitch: string | null = null) {}
  get isRun(): boolean { return this.operatingState === S7CommPlusCpuOperatingState.Run; }
  get isStop(): boolean { return this.operatingState === S7CommPlusCpuOperatingState.Stop; }
}
export class S7CommPlusCpuCycleTime {
  constructor(readonly configuredMinimumMilliseconds: number | null, readonly configuredMaximumMilliseconds: number | null,
    readonly shortestMilliseconds: number, readonly currentMilliseconds: number, readonly longestMilliseconds: number) {}
}
export class S7CommPlusCpuMemoryArea {
  readonly key: string; readonly name: string; readonly totalBytes: bigint; readonly usedBytes: bigint;
  constructor(key: string | null, name: string | null, totalBytes: bigint, usedBytes: bigint) {
    this.key = key ?? ''; this.name = name ?? '';
    this.totalBytes = totalBytes < 0n ? 0n : totalBytes; this.usedBytes = usedBytes < 0n ? 0n : usedBytes;
  }
  get freeBytes(): bigint { return this.totalBytes > this.usedBytes ? this.totalBytes - this.usedBytes : 0n; }
  get usedPercent(): number | null { return this.totalBytes > 0n ? Math.min(100, Number(this.usedBytes) * 100 / Number(this.totalBytes)) : null; }
  get freePercent(): number | null { return this.totalBytes > 0n ? Math.max(0, Number(this.freeBytes) * 100 / Number(this.totalBytes)) : null; }
}
export class S7CommPlusCpuMemoryUsage {
  readonly areas: readonly S7CommPlusCpuMemoryArea[];
  constructor(areas: readonly S7CommPlusCpuMemoryArea[] | null) { this.areas = areas ?? []; }
}
