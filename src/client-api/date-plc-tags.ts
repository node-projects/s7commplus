// Port of DATE in ClientApi/PlcTag.cs. LGPL-3.0-or-later.
import { requireClrArgument, requireClrReference } from '../internal/clr-reference.js';
import { readClrArrayElement } from '../internal/clr-array.js';
import { createClrDateTime } from '../internal/clr-date-time.js';
import { clrRuntimeTypeName } from '../internal/clr-property.js';
import { PlcTag } from './plc-tag.js';
import { ValueUInt, ValueUSIntArray, ValueByteArray } from '../core/primitive-values.js';
import { ValueStruct, ValueStructArray } from '../core/struct-values.js';

const unixEpochTicks = 621355968000000000n;
const dateBaseTicks = BigInt(Date.UTC(1990, 0, 1)) * 10000n + unixEpochTicks;
const dateMaxTicks = BigInt(Date.UTC(2169, 5, 6)) * 10000n + unixEpochTicks;

function dateRangeError(message: string): never {
  throw Object.assign(new RangeError(message + " (Parameter 'Value')"),
    { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
}

function castDtlElement(element: PlcTag | null): PlcTagDTL | null {
  if (element === null || element instanceof PlcTagDTL) return element;
  throw Object.assign(new TypeError(`Unable to cast object of type '${clrRuntimeTypeName(element)}' to type 'S7CommPlusDriver.ClientApi.PlcTagDTL'.`), { name: 'InvalidCastException' });
}

export class PlcTagDate extends PlcTag {
  protected override valueType = 'DateTime';
  private storedValue = dateBaseTicks;
  /** Exact DateTime ticks: 100 ns since 0001-01-01; interpreted without a timezone conversion. */
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) {
    if (typeof value !== 'bigint' || value < dateBaseTicks || value > dateMaxTicks)
      dateRangeError('Date must be >= 1990-01-01 and <= 2169-06-06');
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUInt) === 0) {
      this.value = dateBaseTicks + BigInt((valueObj as ValueUInt).getValue()) * 864000000000n;
      this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUInt { return new ValueUInt(Number((this.value - dateBaseTicks) / 864000000000n)); }
  toString(): string {
    const date = new Date(Number((this.value - unixEpochTicks) / 10000n));
    const pad = (n: number, width = 2) => String(n).padStart(width, '0');
    return PlcTag.resultString(this, `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)}`);
  }
}

export class PlcTagDateAndTime extends PlcTag {
  protected override valueType = 'DateTime';
  private storedValue = dateBaseTicks;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) {
    const upper = BigInt(Date.UTC(2090, 0, 1)) * 10000n + unixEpochTicks;
    if (typeof value !== 'bigint' || value < dateBaseTicks || value >= upper)
      dateRangeError('DateTime must be >= 1990-01-01 and < 2090-01-01');
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      const bytes = (valueObj as ValueUSIntArray).getValue();
      const ts = new Array<number>(8).fill(0);
      for (let i = 0; i < 7; i++) ts[i] = PlcTag.bcdByteToInt(readClrArrayElement(bytes, i));
      ts[7] = readClrArrayElement(bytes, 7) >>> 4;
      const year = ts[0] >= 90 ? 1900 + ts[0] : 2000 + ts[0];
      this.value = createClrDateTime(year, ts[1], ts[2], ts[3], ts[4], ts[5]);
      this.value = this.value + BigInt(ts[6] * 10 + ts[7]) * 10000n;
      this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray {
    const date = new Date(Number((this.value - unixEpochTicks) / 10000n));
    const year = date.getUTCFullYear(), ms = date.getUTCMilliseconds();
    const ts = [year < 2000 ? year - 1900 : year - 2000, date.getUTCMonth() + 1, date.getUTCDate(),
      date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), Math.trunc(ms / 10)];
    const bytes = ts.map(value => PlcTag.intToBcdByte(value));
    bytes.push((ms % 10) << 4);
    return new ValueUSIntArray(bytes);
  }
  toString(): string {
    const date = new Date(Number((this.value - unixEpochTicks) / 10000n));
    const pad = (n: number, width = 2) => String(n).padStart(width, '0');
    let text = `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
    if (date.getUTCMilliseconds() > 0) text += '.' + pad(date.getUTCMilliseconds(), 3);
    return PlcTag.resultString(this, text);
  }
}

export class PlcTagDTL extends PlcTag {
  protected override valueType = 'DateTime';
  private storedValue = unixEpochTicks;
  private storedNanosecond = 0;
  dtlInterfaceTimestamp = 0x10ff4ad6dfd5774cn;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) {
    const upper = BigInt(Date.UTC(2262, 3, 11, 23, 47, 16)) * 10000n + unixEpochTicks;
    if (typeof value !== 'bigint' || value < unixEpochTicks || value > upper) dateRangeError('DateTime must be >= 1970-01-01 and <= 2262-04-11 23:47:16');
    this.storedValue = value;
  }
  get valueNanosecond(): number { return this.storedNanosecond; }
  set valueNanosecond(value: number) {
    if (!Number.isInteger(value) || value < 0 || value > 999999999) dateRangeError('Nanosecond must be <= 999999999');
    this.storedNanosecond = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (valueObj instanceof ValueStructArray) {
      const elements = requireClrReference(valueObj.getValue());
      if (elements.length === 1) valueObj = elements[0];
    }
    if (PlcTag.checkErrorAndType(error, valueObj, ValueStruct) !== 0) { this.quality = 0; return; }
    const structure = valueObj as ValueStruct;
    const element = structure.getValue() === ValueStruct.dtlTypeId && structure.tryGetStructElement(ValueStruct.dtlTypeId);
    if (!(element instanceof ValueByteArray)) { this.quality = 0; return; }
    const bytes = requireClrReference(element.getValue());
    if (bytes.length !== ValueStruct.dtlSize) { this.quality = 0; return; }
    const year = bytes[0] * 256 + bytes[1];
    this.valueNanosecond = bytes[8] * 16777216 + bytes[9] * 65536 + bytes[10] * 256 + bytes[11];
    this.value = createClrDateTime(year, bytes[2], bytes[3], bytes[5], bytes[6], bytes[7]);
    this.dtlInterfaceTimestamp = structure.packedStructInterfaceTimestamp;
    this.quality = 0xc0;
  }
  getWriteValue(): ValueStruct {
    const structure = new ValueStruct(ValueStruct.dtlTypeId);
    structure.packedStructInterfaceTimestamp = this.dtlInterfaceTimestamp;
    structure.addStructElement(ValueStruct.dtlTypeId, new ValueByteArray(this.getPackedValueBytes()));
    return structure;
  }
  getPackedValueBytes(): number[] {
    const date = new Date(Number((this.value - unixEpochTicks) / 10000n)), ns = this.valueNanosecond;
    return [date.getUTCFullYear() >>> 8, date.getUTCFullYear() & 255, date.getUTCMonth() + 1, date.getUTCDate(), 0,
      date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), ns >>> 24, (ns >>> 16) & 255, (ns >>> 8) & 255, ns & 255];
  }
  toString(): string {
    const date = new Date(Number((this.value - unixEpochTicks) / 10000n));
    const pad = (n: number, width = 2) => String(n).padStart(width, '0');
    const text = `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
    let ns = this.valueNanosecond, width: number;
    if (ns % 1000 > 0) width = 9;
    else if (ns % 1000000 > 0) { width = 6; ns /= 1000; }
    else if (ns % 1000000000 > 0) { width = 3; ns /= 1000000; }
    else return text;
    return text + '.' + pad(ns, width);
  }
}

export class PlcTagDateAndTimeArray extends PlcTag {
  protected override valueType = 'DateTime';
  protected override valueIsArray = true;
  private storedValue: bigint[] = [];
  get value(): bigint[] { return this.storedValue; }
  set value(value: bigint[]) {
    const upper = BigInt(Date.UTC(2090, 0, 1)) * 10000n + unixEpochTicks;
    for (const item of requireClrReference(value)) if (typeof item !== 'bigint' || item < dateBaseTicks || item >= upper)
      dateRangeError('DateTime must be >= 1990-01-01 and < 2090-01-01');
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      const values: bigint[] = [], bytes = (valueObj as ValueUSIntArray).getValue();
      let pos = 0;
      do {
        const ts = new Array<number>(8).fill(0);
        for (let i = 0; i < 7; i++) ts[i] = PlcTag.bcdByteToInt(readClrArrayElement(bytes, pos + i));
        ts[7] = readClrArrayElement(bytes, pos + 7) >>> 4;
        const year = ts[0] >= 90 ? 1900 + ts[0] : 2000 + ts[0];
        let value = createClrDateTime(year, ts[1], ts[2], ts[3], ts[4], ts[5]);
        value += BigInt(ts[6] * 10 + ts[7]) * 10000n;
        values.push(value); pos += 8;
      } while (pos < requireClrReference(bytes).length);
      this.value = values; this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray {
    const bytes: number[] = [];
    for (const item of this.value) {
      const date = new Date(Number(item / 10000n - 62135596800000n)), ms = date.getUTCMilliseconds();
      const year = date.getUTCFullYear();
      const ts = [year < 2000 ? year - 1900 : year - 2000, date.getUTCMonth() + 1, date.getUTCDate(),
        date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), Math.trunc(ms / 10)];
      for (let i = 0; i < 7; i++) bytes.push(PlcTag.intToBcdByte(ts[i]));
      bytes.push((ms % 10) << 4);
    }
    return new ValueUSIntArray(bytes);
  }
  toString(): string {
    let text = `<Value type ="DateAndTimeArray" size="${this.value.length}">`;
    for (const item of this.value) {
      const date = new Date(Number(item / 10000n - 62135596800000n));
      const pad = (n: number, width = 2) => String(n).padStart(width, '0');
      let timestamp = `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
      if (date.getUTCMilliseconds() > 0) timestamp += '.' + pad(date.getUTCMilliseconds(), 3);
      text += '<Value>' + timestamp + '</Value>';
    }
    return PlcTag.resultString(this, text + '</Value>');
  }
}

export class PlcTagDTLArray extends PlcTag {
  protected override valueType = 'DateTime';
  protected override valueIsArray = true;
  private storedValue: bigint[] = [];
  private storedNanoseconds: number[] = [];
  private storedTimestamps: bigint[] = [];
  get value(): bigint[] { return this.storedValue; }
  set value(value: bigint[]) { this.storedValue = requireClrArgument(value, 'value'); }
  get valueNanosecond(): number[] { return this.storedNanoseconds; }
  set valueNanosecond(value: number[]) { this.storedNanoseconds = requireClrArgument(value, 'value'); }
  get dtlInterfaceTimestamps(): bigint[] { return this.storedTimestamps; }
  set dtlInterfaceTimestamps(value: bigint[]) { this.storedTimestamps = requireClrArgument(value, 'value'); }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueStructArray) !== 0) { this.quality = 0; return; }
    const structs = requireClrReference((valueObj as ValueStructArray).getValue()), tags = new Array<PlcTagDTL>(structs.length);
    for (let index = 0; index < structs.length; index++) {
      const tag = new PlcTagDTL(`${this.name}[#${index}]`, this.address, this.datatype);
      tag.processReadResult(structs[index], 0n);
      if (tag.quality !== 0xc0) { this.quality = 0; return; }
      tags[index] = tag;
    }
    this.copyElementValues(tags); this.quality = 0xc0;
  }
  getWriteValue(): ValueStructArray {
    this.normalizeAndValidateCompanionArrays();
    if (!this.value.length) return new ValueStructArray([]);
    const first = this.createElementForWrite(0), timestamp = first.dtlInterfaceTimestamp;
    const payload: number[] = [];
    for (let index = 0; index < this.value.length; index++) {
      const element = index === 0 ? first : this.createElementForWrite(index);
      if (element.dtlInterfaceTimestamp !== timestamp) throw Object.assign(
        new Error(`A packed write for DTL array tag '${this.name}' requires the same interface timestamp for every element.`), { name: 'InvalidOperationException' });
      payload.push(...element.getPackedValueBytes());
    }
    return new ValueStructArray(timestamp, payload);
  }
  override completeAggregateRead(itemError: bigint): void {
    super.completeAggregateRead(itemError);
    if (itemError !== 0n || this.quality !== 0xc0) return;
    this.copyElementValues(this.aggregateElements.map(element => castDtlElement(element)));
  }
  override prepareAggregateWrite(): void {
    this.normalizeAndValidateCompanionArrays(); super.prepareAggregateWrite();
    for (let index = 0; index < this.aggregateElements.length; index++) {
      const element = requireClrReference(castDtlElement(this.aggregateElements[index]));
      element.valueNanosecond = readClrArrayElement(this.valueNanosecond, index);
      if (this.dtlInterfaceTimestamps.length > 0) element.dtlInterfaceTimestamp = readClrArrayElement(this.dtlInterfaceTimestamps, index);
    }
  }
  toString(): string {
    const values = this.aggregateElements.length > 0 ? this.aggregateElements.map(e => requireClrReference(castDtlElement(e)).toString()) : this.value.map(value => {
      const date = new Date(Number(value / 10000n - 62135596800000n));
      const pad = (n: number, width = 2) => String(n).padStart(width, '0');
      return `${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${pad(date.getUTCFullYear(), 4)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
    });
    return PlcTag.resultString(this, `<Value type="DTLArray" size="${this.value.length}">${values.map(value => `<Value>${value}</Value>`).join('')}</Value>`);
  }
  private createElementForWrite(index: number): PlcTagDTL {
    const element = new PlcTagDTL(`${this.name}[#${index}]`, this.address, this.datatype);
    element.value = this.value[index]; element.valueNanosecond = this.valueNanosecond[index];
    if (this.dtlInterfaceTimestamps.length > 0) element.dtlInterfaceTimestamp = this.dtlInterfaceTimestamps[index];
    return element;
  }
  private copyElementValues(elements: readonly (PlcTagDTL | null)[]): void {
    this.value = elements.map(e => requireClrReference(e).value); this.valueNanosecond = elements.map(e => requireClrReference(e).valueNanosecond);
    this.dtlInterfaceTimestamps = elements.map(e => requireClrReference(e).dtlInterfaceTimestamp);
  }
  private normalizeAndValidateCompanionArrays(): void {
    if (this.valueNanosecond.length === 0 && this.value.length > 0) this.valueNanosecond = new Array(this.value.length).fill(0);
    if (this.valueNanosecond.length !== this.value.length) throw Object.assign(new Error(`DTL array tag '${this.name}' requires one nanosecond value per date/time value.`), { name: 'InvalidOperationException' });
    if (this.dtlInterfaceTimestamps.length !== 0 && this.dtlInterfaceTimestamps.length !== this.value.length)
      throw Object.assign(new Error(`DTL array tag '${this.name}' requires either zero or one interface timestamp per element.`), { name: 'InvalidOperationException' });
  }
}
