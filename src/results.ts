// Port of S7CommPlusResults.cs. LGPL-3.0-or-later.
import type { ItemAddress } from './address.js';
import type { PlcTag } from './client-api/plc-tag.js';
export class S7CommPlusReadResult {
  constructor(readonly address: ItemAddress, readonly value: unknown, readonly itemError: bigint) {}
  get isSuccess(): boolean { return this.itemError === 0n; }
}
export class S7CommPlusTagReadResult {
  constructor(readonly tag: PlcTag, readonly itemError: bigint) {}
  get isSuccess(): boolean { return this.itemError === 0n; }
}
export class S7CommPlusWriteResult {
  constructor(readonly address: ItemAddress, readonly itemError: bigint) {}
  get isSuccess(): boolean { return this.itemError === 0n; }
}
export class S7CommPlusBatchResult<T> {
  constructor(readonly items: readonly T[]) {}
}
