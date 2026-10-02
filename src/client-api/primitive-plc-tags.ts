// Generated from ClientApi/PlcTag.cs. LGPL-3.0-or-later.
import { PlcTag } from './plc-tag.js';
import { toSingle, retainSingleArray } from '../internal/number-array.js';
import { formatGeneral, formatGeneralSingle, invariantNumberCulture } from '../internal/number-format.js';
import { ValueBool, ValueByte, ValueWord, ValueInt, ValueDWord, ValueDInt, ValueReal, ValueLReal, ValueULInt, ValueLInt, ValueLWord, ValueUSInt, ValueUInt, ValueUDInt, ValueSInt } from '../core/primitive-values.js';

export class PlcTagBool extends PlcTag {
  protected override valueType = 'bool';
  private storedValue: boolean = false;
  get value(): boolean { return this.storedValue; }
  set value(value: boolean) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueBool) === 0) {
      this.value = (valueObj as ValueBool).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueBool { return new ValueBool(this.value); }
  toString(): string { return PlcTag.resultString(this, this.value ? 'True' : 'False'); }
}

export class PlcTagByte extends PlcTag {
  protected override valueType = 'byte';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueByte) === 0) {
      this.value = (valueObj as ValueByte).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueByte { return new ValueByte(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagWord extends PlcTag {
  protected override valueType = 'ushort';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueWord) === 0) {
      this.value = (valueObj as ValueWord).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueWord { return new ValueWord(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagInt extends PlcTag {
  protected override valueType = 'short';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueInt) === 0) {
      this.value = (valueObj as ValueInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueInt { return new ValueInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagDWord extends PlcTag {
  protected override valueType = 'uint';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueDWord) === 0) {
      this.value = (valueObj as ValueDWord).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueDWord { return new ValueDWord(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagDInt extends PlcTag {
  protected override valueType = 'int';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueDInt) === 0) {
      this.value = (valueObj as ValueDInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueDInt { return new ValueDInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagReal extends PlcTag {
  protected override valueType = 'float';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = toSingle(value); }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueReal) === 0) {
      this.value = (valueObj as ValueReal).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueReal { return new ValueReal(this.value); }
  toString(): string { return PlcTag.resultString(this, formatGeneralSingle(this.value)); }
}

export class PlcTagLReal extends PlcTag {
  protected override valueType = 'double';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueLReal) === 0) {
      this.value = (valueObj as ValueLReal).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueLReal { return new ValueLReal(this.value); }
  toString(): string { return PlcTag.resultString(this, formatGeneral(this.value, invariantNumberCulture)); }
}

export class PlcTagULInt extends PlcTag {
  protected override valueType = 'ulong';
  private storedValue: bigint = 0n;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueULInt) === 0) {
      this.value = (valueObj as ValueULInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueULInt { return new ValueULInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagLInt extends PlcTag {
  protected override valueType = 'long';
  private storedValue: bigint = 0n;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueLInt) === 0) {
      this.value = (valueObj as ValueLInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueLInt { return new ValueLInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagLWord extends PlcTag {
  protected override valueType = 'ulong';
  private storedValue: bigint = 0n;
  get value(): bigint { return this.storedValue; }
  set value(value: bigint) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueLWord) === 0) {
      this.value = (valueObj as ValueLWord).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueLWord { return new ValueLWord(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagUSInt extends PlcTag {
  protected override valueType = 'byte';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSInt) === 0) {
      this.value = (valueObj as ValueUSInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSInt { return new ValueUSInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagUInt extends PlcTag {
  protected override valueType = 'ushort';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUInt) === 0) {
      this.value = (valueObj as ValueUInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUInt { return new ValueUInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagUDInt extends PlcTag {
  protected override valueType = 'uint';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUDInt) === 0) {
      this.value = (valueObj as ValueUDInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUDInt { return new ValueUDInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagSInt extends PlcTag {
  protected override valueType = 'sbyte';
  private storedValue: number = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueSInt) === 0) {
      this.value = (valueObj as ValueSInt).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueSInt { return new ValueSInt(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

import { ValueBoolArray, ValueByteArray, ValueWordArray, ValueIntArray, ValueDWordArray, ValueDIntArray, ValueRealArray, ValueUSIntArray, ValueUIntArray, ValueUDIntArray, ValueSIntArray } from '../core/primitive-values.js';

export class PlcTagBoolArray extends PlcTag {
  protected override valueType = 'bool';
  protected override valueIsArray = true;
  private storedValue: boolean[] | null = [false];
  get value(): boolean[] | null { return this.storedValue; }
  set value(value: boolean[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueBoolArray) === 0) {
      this.value = (valueObj as ValueBoolArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueBoolArray { return new ValueBoolArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueBoolArray(this.value).toString()); }
}

export class PlcTagByteArray extends PlcTag {
  protected override valueType = 'byte';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueByteArray) === 0) {
      this.value = (valueObj as ValueByteArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueByteArray { return new ValueByteArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueByteArray(this.value).toString()); }
}

export class PlcTagWordArray extends PlcTag {
  protected override valueType = 'ushort';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueWordArray) === 0) {
      this.value = (valueObj as ValueWordArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueWordArray { return new ValueWordArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueWordArray(this.value).toString()); }
}

export class PlcTagIntArray extends PlcTag {
  protected override valueType = 'short';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueIntArray) === 0) {
      this.value = (valueObj as ValueIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueIntArray { return new ValueIntArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueIntArray(this.value).toString()); }
}

export class PlcTagDWordArray extends PlcTag {
  protected override valueType = 'uint';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueDWordArray) === 0) {
      this.value = (valueObj as ValueDWordArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueDWordArray { return new ValueDWordArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueDWordArray(this.value).toString()); }
}

export class PlcTagDIntArray extends PlcTag {
  protected override valueType = 'int';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueDIntArray) === 0) {
      this.value = (valueObj as ValueDIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueDIntArray { return new ValueDIntArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueDIntArray(this.value).toString()); }
}

export class PlcTagRealArray extends PlcTag {
  protected override valueType = 'float';
  protected override valueIsArray = true;
  private storedValue: number[] | null = retainSingleArray([0]);
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = retainSingleArray(value); }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueRealArray) === 0) {
      this.value = (valueObj as ValueRealArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueRealArray { return new ValueRealArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueRealArray(this.value).toString()); }
}

export class PlcTagUSIntArray extends PlcTag {
  protected override valueType = 'byte';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      this.value = (valueObj as ValueUSIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray { return new ValueUSIntArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueUSIntArray(this.value).toString()); }
}

export class PlcTagUIntArray extends PlcTag {
  protected override valueType = 'ushort';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUIntArray) === 0) {
      this.value = (valueObj as ValueUIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUIntArray { return new ValueUIntArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueUIntArray(this.value).toString()); }
}

export class PlcTagUDIntArray extends PlcTag {
  protected override valueType = 'uint';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUDIntArray) === 0) {
      this.value = (valueObj as ValueUDIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUDIntArray { return new ValueUDIntArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueUDIntArray(this.value).toString()); }
}

export class PlcTagSIntArray extends PlcTag {
  protected override valueType = 'sbyte';
  protected override valueIsArray = true;
  private storedValue: number[] | null = [0];
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueSIntArray) === 0) {
      this.value = (valueObj as ValueSIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueSIntArray { return new ValueSIntArray(this.value); }
  toString(): string { return PlcTag.resultString(this, new ValueSIntArray(this.value).toString()); }
}

export const PlcTagQC = {
  TAG_QUALITY_MASK: 0xC0,
  TAG_STATUS_MASK: 0xFC,
  TAG_LIMIT_MASK: 0x03,
  TAG_QUALITY_BAD: 0x00,
  TAG_QUALITY_UNCERTAIN: 0x40,
  TAG_QUALITY_GOOD: 0xC0,
  TAG_QUALITY_CONFIG_ERROR: 0x04,
  TAG_QUALITY_NOT_CONNECTED: 0x08,
  TAG_QUALITY_DEVICE_FAILURE: 0x0c,
  TAG_QUALITY_SENSOR_FAILURE: 0x10,
  TAG_QUALITY_LAST_KNOWN: 0x14,
  TAG_QUALITY_COMM_FAILURE: 0x18,
  TAG_QUALITY_OUT_OF_SERVICE: 0x1C,
  TAG_QUALITY_WAITING_FOR_INITIAL_DATA: 0x20,
  TAG_QUALITY_LAST_USABLE: 0x44,
  TAG_QUALITY_SENSOR_CAL: 0x50,
  TAG_QUALITY_EGU_EXCEEDED: 0x54,
  TAG_QUALITY_SUB_NORMAL: 0x58,
  TAG_QUALITY_LOCAL_OVERRIDE: 0xD8,
  TAG_LIMIT_OK: 0x00,
  TAG_LIMIT_LOW: 0x01,
  TAG_LIMIT_HIGH: 0x02,
  TAG_LIMIT_CONST: 0x03,
} as const;
