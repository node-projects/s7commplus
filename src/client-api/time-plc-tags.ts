// Port of TIME, LTIME, LTOD and LDT in ClientApi/PlcTag.cs. LGPL-3.0-or-later.
import { PlcTag } from './plc-tag.js';
import { ValueDInt, ValueULInt, ValueWord, ValueUDInt } from '../core/primitive-values.js';
import { ValueTimespan, ValueTimestamp } from '../core/time-values.js';

function timeRangeError(message: string): never {
  throw Object.assign(new RangeError(message + " (Parameter 'Value')"),
    { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
}

export class PlcTagTime extends PlcTag {
  protected override valueType = 'int';
  private storedValue = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueDInt) === 0) {
      this.value = (valueObj as ValueDInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueDInt { return new ValueDInt(this.value); }
  toString(): string {
    const divs = [86400000, 3600000, 60000, 1000, 1], widths = [0, 2, 2, 2, 3], suffixes = ['d', 'h', 'm', 's', 'ms'];
    let vtime = this.value, text = '';
    if (vtime === 0) text = '0ms';
    else {
      const negative = vtime < 0;
      if (negative) { text = '-'; for (let i = 0; i < 5; i++) divs[i] = -divs[i]; }
      for (let i = 0; i < 5; i++) {
        const val = Math.trunc(vtime / divs[i]); vtime -= val * divs[i];
        if (val > 0) {
          text += String(val).padStart(widths[i], '0') + suffixes[i];
          if ((!negative && vtime > 0) || (negative && vtime < 0)) text += '_';
        }
      }
    }
    return PlcTag.resultString(this, text);
  }
}

export class PlcTagLTime extends PlcTag {
  protected override valueType = 'long';
  private storedValue = 0n;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueTimespan) === 0) {
      this.value = (valueObj as ValueTimespan).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueTimespan { return new ValueTimespan(this.value); }
  private valueAsString(): string { return ValueTimespan.toString(this.value); }
  toString(): string { return PlcTag.resultString(this, this.valueAsString()); }
}

export class PlcTagLTOD extends PlcTag {
  protected override valueType = 'ulong';
  private storedValue = 0n;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) {
    if (typeof value !== 'bigint' || value < 0n || value >= 86400000000000n) timeRangeError('Number if nanoseconds must be < 86400000000000');
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueULInt) === 0) {
      this.value = (valueObj as ValueULInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueULInt { return new ValueULInt(this.value); }
  toString(): string {
    let v = this.value;
    const ns = v % 1000000000n; v /= 1000000000n;
    const s = v % 60n; v /= 60n; const m = v % 60n; v /= 60n;
    const pad = (n: bigint, width = 2) => n.toString().padStart(width, '0');
    const tod = `${pad(v)}:${pad(m)}:${pad(s)}` + (ns > 0n ? '.' + pad(ns, 9) : '');
    return PlcTag.resultString(this, tod);
  }
}

export class PlcTagLDT extends PlcTag {
  protected override valueType = 'ulong';
  private storedValue = 0n;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueTimestamp) === 0) {
      this.value = (valueObj as ValueTimestamp).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueTimestamp { return new ValueTimestamp(this.value); }
  private valueAsString(): string { return ValueTimestamp.toString(this.value); }
  toString(): string { return PlcTag.resultString(this, this.valueAsString()); }
}

export class PlcTagS5Time extends PlcTag {
  private storedTimeValue = 0;
  private storedTimeBase = 0;
  get timeValue(): number { return this.storedTimeValue; }
  set timeValue(value: number) {
    if (!Number.isInteger(value) || value < 0 || value > 999) timeRangeError('TimeValue must be >= 0 and <= 999');
    this.storedTimeValue = value;
  }
  get timeBase(): number { return this.storedTimeBase; }
  set timeBase(value: number) {
    if (!Number.isInteger(value) || value < 0 || value > 3) timeRangeError('TimeBase must be >= 0 and <= 3');
    this.storedTimeBase = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueWord) === 0) {
      const value = (valueObj as ValueWord).getValue();
      this.timeValue = PlcTag.bcdUshortToUshort(value & 0x0fff);
      this.timeBase = (value & 0x3000) >>> 12;
      this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueWord {
    let value = PlcTag.ushortToBcdUshort(this.timeValue);
    value |= (this.timeBase & 3) << 12;
    return new ValueWord(value);
  }
  toString(): string {
    let text = '';
    switch (this.timeBase) {
      case 0: text = this.timeValue * 10 + 'ms'; break;
      case 1: text = this.timeValue * 100 + 'ms'; break;
      case 2: text = this.timeValue * 1000 + 'ms'; break;
      case 3: text = this.timeValue * 10000 + 'ms'; break;
    }
    return PlcTag.resultString(this, text);
  }
}

export class PlcTagTimeOfDay extends PlcTag {
  protected override valueType = 'uint';
  private storedValue = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) {
    if (!Number.isInteger(value) || value < 0 || value >= 86400000) timeRangeError('Number if milliseconds must be < 86400000');
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUDInt) === 0) {
      this.value = (valueObj as ValueUDInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUDInt { return new ValueUDInt(this.value); }
  toString(): string {
    let v = this.value;
    const ms = v % 1000; v = Math.trunc(v / 1000);
    const s = v % 60; v = Math.trunc(v / 60);
    const m = v % 60; v = Math.trunc(v / 60);
    const pad = (n: number, width = 2) => String(n).padStart(width, '0');
    return PlcTag.resultString(this, `${pad(v)}:${pad(m)}:${pad(s)}` + (ms > 0 ? '.' + pad(ms, 3) : ''));
  }
}
