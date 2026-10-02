// Port of S7CommPlusMetadataTypes.cs. LGPL-3.0-or-later.
/** Four-component version used by the PLC identity records. */
export class S7CommPlusVersion {
  constructor(readonly major: number, readonly minor: number, readonly build: number, readonly revision: number) {
    for (const component of [major, minor, build, revision])
      if (!Number.isInteger(component) || component < 0 || component > 2147483647) throw new RangeError('Invalid version component');
  }
  toString(): string { return `${this.major}.${this.minor}.${this.build}.${this.revision}`; }
}
export class S7CommPlusCpuInfo {
  plcName: string | null = null;
  projectName: string | null = null;
  versionTia: S7CommPlusVersion | null = null;
  version2: S7CommPlusVersion | null = null;
  cpuMlfb: string | null = null;
  cpuSerial: string | null = null;
  cpuFirmware: S7CommPlusVersion | null = null;
}
