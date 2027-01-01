// Port of ClientApi/PlcTag.cs shared behavior. LGPL-3.0-or-later.
import type { VarInfo } from './browser.js';
import type { S7CommPlusArrayDimension } from '../browse-options.js';
import { ItemAddress } from '../address.js';
import { PValue } from '../core/p-value.js';
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { readClrArrayElement, throwClrIndexOutOfRange } from '../internal/clr-array.js';
import { clrDefaultValue, getClrValueProperty, sameClrPropertyType, type ClrPropertyType } from '../internal/clr-property.js';
import { setNumberPreservingNaN } from '../internal/number-array.js';

function argument(message: string, paramName: string): never {
  throw Object.assign(new TypeError(`${message} (Parameter '${paramName}')`), { name: 'ArgumentException', paramName });
}
function sameValues(a: readonly unknown[], b: readonly unknown[] | null): boolean {
  return b !== null && a.length === b.length && a.every((v, i) => v === b[i] || (Number.isNaN(v) && Number.isNaN(b[i])));
}
function conflict(): never {
  throw Object.assign(new Error('Both the flat and multidimensional values were changed. Assign one value before writing.'), { name: 'InvalidOperationException' });
}
const integerBounds: Readonly<Record<string, readonly [number, number]>> = {
  sbyte: [-128, 127], byte: [0, 255], short: [-32768, 32767], ushort: [0, 65535],
  int: [-2147483648, 2147483647], uint: [0, 4294967295],
};
function matchesType(value: unknown, type: ClrPropertyType): boolean {
  if (type.arrayDepth) return value === null || (Array.isArray(value) && value.every(item => matchesType(item, { name: type.name, arrayDepth: type.arrayDepth - 1 })));
  switch (type.name) {
    case 'string': return value === null || typeof value === 'string';
    case 'char': return typeof value === 'string' && value.length === 1;
    case 'bool': return typeof value === 'boolean';
    case 'DateTime': return typeof value === 'bigint';
    case 'long': return typeof value === 'bigint' && BigInt.asIntN(64, value) === value;
    case 'ulong': return typeof value === 'bigint' && BigInt.asUintN(64, value) === value;
    case 'float': case 'double': return typeof value === 'number';
    default: {
      const bounds = integerBounds[type.name];
      return typeof value === 'number' && Number.isInteger(value) && (!bounds || (value >= bounds[0] && value <= bounds[1]));
    }
  }
}

export abstract class PlcTag {
  private elements: readonly PlcTag[] = [];
  private aggregate: unknown[] | null = null;
  private dimensions: readonly number[] = [];
  private declaration: readonly S7CommPlusArrayDimension[] = [];
  private snapshot: readonly unknown[] | null = null;
  private aggregateElementType: ClrPropertyType | null = null;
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
  get aggregateDimensions(): readonly number[] { return this.dimensions; }
  get arrayDimensions(): readonly S7CommPlusArrayDimension[] { return this.declaration; }
  setArrayDimensions(dimensions: readonly S7CommPlusArrayDimension[] | null): void {
    this.declaration = dimensions?.slice() ?? [];
  }
  get aggregateValue(): unknown[] | null {
    if (this.dimensions.length > 1) {
      const flat = getClrValueProperty(this)?.getValue(this);
      if (Array.isArray(flat) && flat.length === this.elements.length && !sameValues(flat, this.snapshot)) {
        if (this.snapshot && this.aggregate) {
          const current = this.flatten(this.aggregate);
          if (!sameValues(current, this.snapshot) && !sameValues(flat, current)) conflict();
        }
        this.aggregate = this.reshape(flat);
        this.snapshot = flat.slice();
      }
    }
    return this.aggregate;
  }
  getMaxStringLength(): number { return 0; }
  getValue(): unknown {
    if (this.dimensions.length > 1) return this.aggregateValue;
    const property = getClrValueProperty(this);
    if (this.elements.length && !this.compatible(property?.type)) return this.aggregateValue;
    return property?.getValue(this) ?? null;
  }
  setValue(value: unknown): void {
    if (this.dimensions.length > 1 && Array.isArray(value)) {
      const flat = this.flatten(value);
      this.distribute(flat, true);
      this.aggregate = value;
      this.mirror(flat);
      return;
    }
    const property = getClrValueProperty(this);
    if (this.elements.length && !this.compatible(property?.type)) {
      if (!Array.isArray(value)) argument('An aggregate requires an array value.', 'value');
      this.distribute(value, false);
      this.aggregate = value;
      return;
    }
    if (property) {
      if (value !== null && !matchesType(value, property.type)) argument('Value must match the PLC tag value type.', 'value');
      property.setValue(this, value, property.type);
    }
  }
  private compatible(type?: ClrPropertyType): boolean {
    const element = getClrValueProperty(this.elements[0])?.type;
    return !!element && !!type && element.name === type.name && element.arrayDepth + 1 === type.arrayDepth;
  }
  // Use rectangular nested JS arrays with the last declared subscript varying fastest.
  private reshape(values: unknown[]): unknown[] {
    let offset = 0;
    const build = (depth: number): unknown[] => {
      const length = this.dimensions[depth];
      if (depth + 1 === this.dimensions.length) {
        const row = values.slice(offset, offset + length);
        offset += length;
        return row;
      }
      return Array.from({ length }, () => build(depth + 1));
    };
    return build(0);
  }
  private flatten(shaped: unknown[]): unknown[] {
    const flat: unknown[] = [];
    const visit = (part: unknown, depth: number): void => {
      if (depth === this.dimensions.length) { flat.push(part); return; }
      if (!Array.isArray(part) || part.length !== this.dimensions[depth])
        argument(`Aggregate tag '${this.name}' requires dimension ${depth} to have length ${this.dimensions[depth]}.`, 'multiDimValue');
      for (const item of part) visit(item, depth + 1);
    };
    visit(shaped, 0);
    return flat;
  }
  private distribute(values: unknown[], multi: boolean): void {
    const type = getClrValueProperty(this.elements[0])?.type;
    if (!type || values.length !== this.elements.length ||
        (values === this.aggregate && this.aggregateElementType && !sameClrPropertyType(type, this.aggregateElementType)) ||
        !values.every(value => matchesType(value, type))) {
      if (multi) argument('Array element type must match the PLC tag value type.', 'multiDimValue');
      argument('Array type and length must match the aggregate elements.', 'values');
    }
    this.aggregateElementType = type;
    for (let i = 0; i < values.length; i++) requireClrReference(this.elements[i]).setValue(values[i]);
  }
  private mirror(flat: unknown[]): void {
    const property = getClrValueProperty(this);
    if (property && this.compatible(property.type)) property.setValue(this, flat, property.type);
    this.snapshot = flat.slice();
  }
  abstract processReadResult(value: unknown, error: bigint): void;
  abstract getWriteValue(): PValue;
  processWriteResult(error: bigint): void { this.lastWriteError = error; }
  protected static checkErrorAndType(error: bigint, value: unknown, type: unknown): number {
    if (error !== 0n) return -1;
    return (requireClrReference(value) as object).constructor === type ? 0 : -1;
  }
  setAggregateElements(elements: readonly PlcTag[], dimensions?: readonly number[] | null): void {
    this.elements = requireClrArgument(elements, 'elements');
    this.dimensions = dimensions && dimensions.length > 1 ? dimensions.slice() : [];
    if (this.dimensions.length) {
      let count = 1n;
      for (const length of this.dimensions) {
        if (!Number.isInteger(length) || length < 1 || length > 0x7fffffff)
          argument('Aggregate dimensions must be positive CLR array lengths.', 'dimensions');
        count *= BigInt(length);
        if (count > 0x7fffffffffffffffn) throw Object.assign(new RangeError('Arithmetic operation resulted in an overflow.'), { name: 'OverflowException' });
      }
      if (count !== BigInt(elements.length)) argument('Aggregate dimensions must match the element count.', 'dimensions');
    }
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
    this.aggregate = this.dimensions.length > 1 ? this.reshape(values) : values;
    this.aggregateElementType = elementValueProperty.type;
    const aggregateValueProperty = getClrValueProperty(this);
    const valuesType = { name: elementValueProperty.type.name, arrayDepth: elementValueProperty.type.arrayDepth + 1 };
    if (aggregateValueProperty !== null && sameClrPropertyType(aggregateValueProperty.type, valuesType))
      aggregateValueProperty.setValue(this, values, valuesType);
    this.snapshot = values.slice();
    this.quality = 0xc0;
  }
  prepareAggregateWrite(): void {
    if (this.elements.length === 0) return;
    const aggregateValueProperty = getClrValueProperty(this);
    if (this.dimensions.length > 1 && this.aggregateValue) {
      const shaped = this.flatten(this.aggregateValue);
      if (!sameValues(shaped, this.snapshot)) {
        const flat = aggregateValueProperty?.getValue(this);
        if (Array.isArray(flat) && this.snapshot && !sameValues(flat, this.snapshot) && !sameValues(flat, shaped)) conflict();
        this.distribute(shaped, true);
        this.mirror(shaped);
        return;
      }
    }
    if (!this.compatible(aggregateValueProperty?.type) || !aggregateValueProperty) {
      if (!this.dimensions.length && this.aggregate) this.distribute(this.aggregate, false);
      return;
    }
    const values = aggregateValueProperty.getValue(this) as unknown[] | null;
    if (!values || values.length !== this.elements.length)
      throw Object.assign(new Error(`Aggregate tag '${this.name}' requires ${this.elements.length} values, but received ${values?.length ?? 0}.`), { name: 'InvalidOperationException' });
    for (let index = 0; index < this.elements.length; index++) {
      const element = this.elements[index], elementValueProperty = getClrValueProperty(element);
      if (elementValueProperty === null) throw Object.assign(new Error(`Aggregate element '${element.name}' has no writable Value property.`), { name: 'InvalidOperationException' });
      elementValueProperty.setValue(element, readClrArrayElement(values, index),
        { name: aggregateValueProperty.type.name, arrayDepth: aggregateValueProperty.type.arrayDepth - 1 });
    }
    if (this.dimensions.length > 1) {
      this.aggregate = this.reshape(values);
      this.snapshot = values.slice();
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
