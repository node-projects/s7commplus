// Port of S7CommPlusCpuCultureInfo.cs. LGPL-3.0-or-later.
import { cultureNames, cultureLcidAliases } from './internal/culture-names.js';
import { EOL } from 'node:os';
import { numberCultures } from './internal/number-cultures.js';
import type { NumberCulture } from './internal/number-format.js';
export interface S7CommPlusCultureInfo { readonly lcid: number; readonly name: string; readonly numberFormat: NumberCulture }
export class S7CommPlusCpuCultureInfo {
  private static readonly cultureCache = new Map<number, S7CommPlusCultureInfo>();
  readonly languageIds: readonly number[];
  readonly cultures: readonly S7CommPlusCultureInfo[];
  readonly unresolvedLanguageIds: readonly number[];
  constructor(languageIds: Iterable<number> | null) {
    this.languageIds = [...new Set(languageIds ?? [])];
    this.cultures = this.languageIds.map(id => S7CommPlusCpuCultureInfo.tryGetCultureInfo(id)).filter(culture => culture !== null);
    this.unresolvedLanguageIds = this.languageIds.filter(id => S7CommPlusCpuCultureInfo.tryGetCultureInfo(id) === null);
  }
  get primaryLanguageId(): number | null { return this.languageIds[0] ?? null; }
  get primaryCulture(): S7CommPlusCultureInfo | null { return this.primaryLanguageId === null ? null : S7CommPlusCpuCultureInfo.tryGetCultureInfo(this.primaryLanguageId); }
  private static tryGetCultureInfo(id: number): S7CommPlusCultureInfo | null {
    if (!Number.isInteger(id) || id < -2147483648 || id > 2147483647) throw new RangeError('Invalid culture ID');
    if (id <= 0) {
      const error = Object.assign(new RangeError(`culture ('${id}') must be a non-negative and non-zero value. (Parameter 'culture')${EOL}Actual value was ${id}.`), { paramName: 'culture' });
      error.name = 'ArgumentOutOfRangeException'; throw error;
    }
    const name = cultureNames[id];
    if (name === undefined) return null;
    let culture = this.cultureCache.get(id);
    if (culture === undefined) {
      culture = Object.freeze({ lcid: cultureLcidAliases[id] ?? id, name, numberFormat: Object.freeze(numberCultures[id]) });
      this.cultureCache.set(id, culture);
    }
    return culture;
  }
}
