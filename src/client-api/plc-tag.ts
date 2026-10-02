// Port of ClientApi/PlcTag.cs shared behavior. LGPL-3.0-or-later.
import type { VarInfo } from './browser.js';
import { ItemAddress } from '../address.js';
import { PValue } from '../core/p-value.js';
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { readClrArrayElement, throwClrIndexOutOfRange } from '../internal/clr-array.js';
import { clrDefaultValue, getClrValueProperty, sameClrPropertyType } from '../internal/clr-property.js';
import { setNumberPreservingNaN } from '../internal/number-array.js';

export abstract class PlcTag {
  private elements: readonly PlcTag[] = [];
  private aggregate: unknown[] | null = null;
  private traceAddressMetadata: { opt: number; optBit: number; nonOpt: number; nonOptBit: number } | null = null;
  get hasTraceAddressMetadata(): boolean { return this.traceAddressMetadata !== null; }
  get traceOptimizedByteOffset(): number { return this.traceAddressMetadata?.opt ?? 0; }
  get traceOptimizedBitOffset(): number { return this.traceAddressMetadata?.optBit ?? 0; }
  get traceNonOptimizedByteOffset(): number { return this.traceAddressMetadata?.nonOpt ?? 0; }
  get traceNonOptimizedBitOffset(): number { return this.traceAddressMetadata?.nonOptBit ?? 0; }
  setTraceAddressMetadata(info: VarInfo): void {
    requireClrArgument(info, 'varInfo');
    this.traceAddressMetadata = { opt: info.optAddress, optBit: info.optBitoffset, nonOpt: info.nonOptAddress, nonOptBit: info.nonOptBitoffset };
  }
  quality = 0x20;
  lastReadError = 0n;
  lastWriteError = 0n;
  /** CLR property type counterpart used by aggregate adapters. */
  protected valueType = '';
  protected valueIsArray = false;
  constructor(public name: string, public address: ItemAddress, public datatype: number) {}
  get aggregateElements(): readonly PlcTag[] { return this.elements; }
  get aggregateValue(): unknown[] | null { return this.aggregate; }
  abstract processReadResult(value: unknown, error: bigint): void;
  abstract getWriteValue(): PValue;
  processWriteResult(error: bigint): void { this.lastWriteError = error; }
  protected static checkErrorAndType(error: bigint, value: unknown, type: unknown): number {
    if (error !== 0n) return -1;
    return (requireClrReference(value) as object).constructor === type ? 0 : -1;
  }
  setAggregateElements(elements: readonly PlcTag[]): void {
    this.elements = requireClrArgument(elements, 'elements');
  }
  completeAggregateRead(itemError: bigint): void {
    this.lastReadError = itemError;
    if (itemError !== 0n || this.elements.length === 0) {
      this.quality = 0; this.aggregate = null; return;
    }
    const elementValueProperty = getClrValueProperty(this.elements[0]);
    if (elementValueProperty === null) { this.quality = 0; this.aggregate = null; return; }
    const values = new Array<unknown>(this.elements.length).fill(clrDefaultValue(elementValueProperty.type));
    for (let index = 0; index < this.elements.length; index++) {
      const value = elementValueProperty.getValue(this.elements[index]);
      if (index >= values.length) throwClrIndexOutOfRange();
      if (typeof value === 'number') setNumberPreservingNaN(values, index, value); else values[index] = value;
    }
    this.aggregate = values;
    const aggregateValueProperty = getClrValueProperty(this);
    const valuesType = { name: elementValueProperty.type.name, arrayDepth: elementValueProperty.type.arrayDepth + 1 };
    if (aggregateValueProperty !== null && sameClrPropertyType(aggregateValueProperty.type, valuesType))
      aggregateValueProperty.setValue(this, values, valuesType);
    this.quality = 0xc0;
  }
  prepareAggregateWrite(): void {
    if (this.elements.length === 0) return;
    const aggregateValueProperty = getClrValueProperty(this);
    if (!aggregateValueProperty || aggregateValueProperty.type.arrayDepth === 0) return;
    const values = aggregateValueProperty.getValue(this) as unknown[] | null;
    if (!values || values.length !== this.elements.length)
      throw Object.assign(new Error(`Aggregate tag '${this.name}' requires ${this.elements.length} values, but received ${values?.length ?? 0}.`), { name: 'InvalidOperationException' });
    for (let index = 0; index < this.elements.length; index++) {
      const element = this.elements[index], elementValueProperty = getClrValueProperty(element);
      if (elementValueProperty === null) throw Object.assign(new Error(`Aggregate element '${element.name}' has no writable Value property.`), { name: 'InvalidOperationException' });
      elementValueProperty.setValue(element, readClrArrayElement(values, index),
        { name: aggregateValueProperty.type.name, arrayDepth: aggregateValueProperty.type.arrayDepth - 1 });
    }
  }
  protected static resultString(tag: PlcTag, value: string | null): string { return `${(tag.quality & 0xffff).toString(16).toUpperCase().padStart(2, '0')}: ${value ?? ''}`; }
  protected static bcdByteToInt(value: number): number { return 10 * Math.trunc(value / 16) + value % 16; }
  protected static intToBcdByte(value: number): number { return (Math.trunc(value / 10) * 16 + value % 10) & 255; }
  protected static bcdUshortToUshort(value: number): number { return ((value & 15) + ((value & 0xf0) >>> 4) * 10 + ((value & 0xf00) >>> 8) * 100 + ((value & 0xf000) >>> 12) * 1000) & 65535; }
  protected static ushortToBcdUshort(value: number): number {
    let result = 0;
    for (let index = 0; index < 4; index++) { result |= (value % 10) << (index * 4); value = Math.trunc(value / 10); }
    return result;
  }
}
