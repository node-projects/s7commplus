// Port of pointer, ANY and WCHAR classes in ClientApi/PlcTag.cs. LGPL-3.0-or-later.
import { requireClrReference } from '../internal/clr-reference.js';
import { readClrArrayElement } from '../internal/clr-array.js';
import { blockCopyUInt16 } from '../internal/clr-buffer.js';
import { decodeText } from '../internal/text-encoding.js';
import { PlcTag } from './plc-tag.js';
import { ValueUSIntArray, ValueUInt, ValueUIntArray } from '../core/primitive-values.js';
import { ItemAddress } from '../address.js';
import { ValueStruct } from '../core/struct-values.js';

export class PlcTagStruct extends PlcTag {
  protected override valueType = 'uint';
  private storedValue = 0;
  get value(): number { return this.storedValue; }
  set value(value: number) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueStruct) === 0) {
      this.value = (valueObj as ValueStruct).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueStruct { return new ValueStruct(this.value); }
  toString(): string { return PlcTag.resultString(this, String(this.value)); }
}

export class PlcTagPointer extends PlcTag {
  protected override valueType = 'byte';
  protected override valueIsArray = true;
  private storedValue: number[] | null = new Array<number>(6).fill(0);
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      this.value = (valueObj as ValueUSIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray { return new ValueUSIntArray(this.value); }
  toString(): string {
    const bytes = this.value;
    const dbnr = readClrArrayElement(bytes, 0) * 256 + readClrArrayElement(bytes, 1);
    const area = readClrArrayElement(bytes, 2), bitnr = readClrArrayElement(bytes, 5) & 7;
    const bytenr = (readClrArrayElement(bytes, 5) >>> 3) + readClrArrayElement(bytes, 4) * 32 + (readClrArrayElement(bytes, 3) & 7) * 8192;
    return PlcTag.resultString(this, `DB=${dbnr} Area=0x${area.toString(16).toUpperCase().padStart(2, '0')} Byte=${bytenr} Bit=${bitnr}`);
  }
}

export class PlcTagAny extends PlcTag {
  protected override valueType = 'byte';
  protected override valueIsArray = true;
  private storedValue: number[] | null = new Array<number>(10).fill(0);
  get value(): number[] | null { return this.storedValue; }
  set value(value: number[] | null) { this.storedValue = value; }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      this.value = (valueObj as ValueUSIntArray).getValue(); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray { return new ValueUSIntArray(this.value); }
  toString(): string {
    const bytes = this.value;
    const hdr = readClrArrayElement(bytes, 0), datatype = readClrArrayElement(bytes, 1);
    const factor = readClrArrayElement(bytes, 2) * 256 + readClrArrayElement(bytes, 3);
    const dbnr = readClrArrayElement(bytes, 4) * 256 + readClrArrayElement(bytes, 5);
    const area = readClrArrayElement(bytes, 6), bitnr = readClrArrayElement(bytes, 9) & 7;
    const bytenr = (readClrArrayElement(bytes, 9) >>> 3) + readClrArrayElement(bytes, 8) * 32 + (readClrArrayElement(bytes, 7) & 7) * 8192;
    const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');
    return PlcTag.resultString(this, `HDR=${hex(hdr)} Type=${hex(datatype)} Factor=${factor} DB=${dbnr} Area=0x${hex(area)} Byte=${bytenr} Bit=${bitnr}`);
  }
}

export class PlcTagWChar extends PlcTag {
  protected override valueType = 'char';
  private storedValue = '\0';
  get value(): string { return this.storedValue; }
  set value(value: string) {
    if (typeof value !== 'string' || value.length !== 1) throw new RangeError('WCHAR requires one UTF-16 code unit');
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUInt) === 0) {
      this.value = String.fromCharCode((valueObj as ValueUInt).getValue()); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUInt { return new ValueUInt(this.value.charCodeAt(0)); }
  toString(): string { return PlcTag.resultString(this, this.value); }
}

export class PlcTagWString extends PlcTag {
  override getMaxStringLength(): number { return this.maxLength; }
  protected override valueType = 'string';
  private storedValue: string | null = null;
  constructor(name: string, address: ItemAddress, softdatatype: number, private maxLength = 254) {
    super(name, address, softdatatype);
    if (!Number.isInteger(maxLength) || maxLength < 0 || maxLength > 65535) throw new RangeError('Maximum length must fit UInt16');
  }
  get value(): string | null { return this.storedValue; }
  set value(value: string | null) {
    if (requireClrReference(value).length > this.maxLength) throw Object.assign(
      new RangeError(`String is longer than the allowed max. length of ${this.maxLength} (Parameter 'Value')`),
      { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUIntArray) === 0) {
      const words = (valueObj as ValueUIntArray).getValue();
      readClrArrayElement(words, 0); // The C# remote maximum read is unused.
      const actualLength = readClrArrayElement(words, 1);
      const bytes = Buffer.alloc(actualLength * 2);
      blockCopyUInt16(words, 4, bytes, 0, actualLength * 2);
      this.value = decodeText(bytes, 'utf-16');
      this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUIntArray {
    const text = requireClrReference(this.value);
    const words = new Array<number>(this.maxLength + 2).fill(0);
    words[0] = this.maxLength; words[1] = text.length & 65535;
    for (let i = 0; i < text.length; i++) words[i + 2] = text.charCodeAt(i);
    return new ValueUIntArray(words);
  }
  toString(): string { return PlcTag.resultString(this, this.value); }
}
