// Port of Net/Error.cs. LGPL-3.0-or-later.
import { S7Consts } from './errors.js';

/** Symbolic constant names, distinct from S7Client.errorText's descriptions. */
export class Error {
  private static readonly errorsDictionary = new Map<number, string>(
    Object.entries(S7Consts).filter(([name]) => name.startsWith('err')).map(([name, value]) => [value, name]));
  static getErrorText(error: number): string | null { return this.errorsDictionary.get(error) ?? null; }
}
