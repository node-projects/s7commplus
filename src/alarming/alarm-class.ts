// Port of Alarming/S7CommPlusAlarmClass.cs. LGPL-3.0-or-later.
function copyTranslations(values: ReadonlyMap<number, string>): ReadonlyMap<number, string> {
  const reject = () => { throw new TypeError('Alarm class translations are read-only.'); };
  return Object.defineProperties(new Map(values), {
    set: { value: reject }, delete: { value: reject }, clear: { value: reject }
  });
}

export class S7CommPlusAlarmClass {
  readonly displayNames: ReadonlyMap<number, string>;
  readonly shortNames: ReadonlyMap<number, string>;
  constructor(readonly id: number, readonly name: string, readonly priority: number | null,
    readonly acknowledgementRequired: boolean | null, displayNames: ReadonlyMap<number, string>,
    shortNames: ReadonlyMap<number, string>) {
    this.displayNames = copyTranslations(displayNames);
    this.shortNames = copyTranslations(shortNames);
  }
}
