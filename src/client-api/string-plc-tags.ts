// Port of CHAR and STRING in ClientApi/PlcTag.cs. LGPL-3.0-or-later.
import { requireClrReference } from '../internal/clr-reference.js';
import { readClrArrayElement } from '../internal/clr-array.js';
import { PlcTag } from './plc-tag.js';
import { ItemAddress } from '../address.js';
import { ValueUSInt, ValueUSIntArray } from '../core/primitive-values.js';
import { encodedByteCount, encodeText, decodeText, decodeTextRange } from '../internal/text-encoding.js';

function lengthError(maxLength: number): never {
  throw Object.assign(new RangeError(`String is longer than the allowed max. length of ${maxLength} (Parameter 'Value')`),
    { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
}

export class PlcTagChar extends PlcTag {
  protected override valueType = 'char';
  private storedValue = '\0';
  private encoding: string | null = 'ISO-8859-1';
  get value(): string { return this.storedValue; }
  set value(value: string) {
    if (typeof value !== 'string' || value.length !== 1) throw new RangeError('CHAR requires one UTF-16 code unit');
    const encoded = encodeText(value, this.encoding);
    if (encoded.length !== 1 || readClrArrayElement(decodeText(encoded, this.encoding), 0) !== value) throw Object.assign(
      new RangeError(`Character must fit in one byte of ${this.encoding}. (Parameter 'value')`),
      { name: 'ArgumentOutOfRangeException', paramName: 'value' });
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSInt) === 0) {
      const bytes = Buffer.alloc(1); bytes[0] = (valueObj as ValueUSInt).getValue();
      this.value = readClrArrayElement(decodeText(bytes, this.encoding), 0); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSInt {
    const bytes = encodeText(this.value, this.encoding);
    return new ValueUSInt(readClrArrayElement(bytes, 0));
  }
  setCharEncoding(encoding: string | null): void { this.encoding = encoding; }
  toString(): string { return PlcTag.resultString(this, this.value); }
}

export class PlcTagString extends PlcTag {
  override getMaxStringLength(): number { return this.maxLength; }
  protected override valueType = 'string';
  private storedValue: string | null = null;
  private encoding: string | null = 'ISO-8859-1';
  constructor(name: string, address: ItemAddress, softdatatype: number, private maxLength = 254) {
    super(name, address, softdatatype);
    if (!Number.isInteger(maxLength) || maxLength < 0 || maxLength > 255) throw new RangeError('Maximum length must fit Byte');
  }
  get value(): string | null { return this.storedValue; }
  set value(value: string | null) {
    if (encodedByteCount(value, this.encoding) > this.maxLength) lengthError(this.maxLength);
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      const bytes = (valueObj as ValueUSIntArray).getValue();
      readClrArrayElement(bytes, 0); // C# reads the remote maximum even though it is unused.
      const actualLength = readClrArrayElement(bytes, 1);
      this.value = decodeTextRange(bytes, 2, actualLength, this.encoding); this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray {
    const encoded = encodeText(this.value, this.encoding);
    if (encoded.length > this.maxLength) throw Object.assign(new RangeError("Encoded string exceeds its declared byte capacity. (Parameter 'Value')"),
      { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
    const bytes = new Array<number>(this.maxLength + 2).fill(0); bytes[0] = this.maxLength; bytes[1] = encoded.length & 255;
    for (let i = 0; i < encoded.length; i++) {
      bytes[i + 2] = encoded[i];
    }
    return new ValueUSIntArray(bytes);
  }
  setStringEncoding(encoding: string | null): void { this.encoding = encoding; }
  toString(): string { return PlcTag.resultString(this, this.value); }
}

export class PlcTagStringArray extends PlcTag {
  override getMaxStringLength(): number { return this.maxLength; }
  protected override valueType = 'string';
  protected override valueIsArray = true;
  private storedValue: (string | null)[] | null = null;
  private encoding: string | null = 'ISO-8859-1';
  constructor(name: string, address: ItemAddress, softdatatype: number, private maxLength = 254) {
    super(name, address, softdatatype);
    if (!Number.isInteger(maxLength) || maxLength < 0 || maxLength > 255) throw new RangeError('Maximum length must fit Byte');
  }
  get value(): (string | null)[] | null { return this.storedValue; }
  set value(value: (string | null)[] | null) {
    for (const item of requireClrReference(value)) {
      if (encodedByteCount(item, this.encoding) > this.maxLength) lengthError(this.maxLength);
    }
    this.storedValue = value;
  }
  processReadResult(valueObj: unknown, error: bigint): void {
    this.lastReadError = error;
    if (PlcTag.checkErrorAndType(error, valueObj, ValueUSIntArray) === 0) {
      const bytes = (valueObj as ValueUSIntArray).getValue();
      const strings: string[] = [];
      let pos = 0;
      do {
        const maximumLength = readClrArrayElement(bytes, pos), actualLength = readClrArrayElement(bytes, pos + 1);
        strings.push(decodeTextRange(bytes, pos + 2, actualLength, this.encoding));
        pos += maximumLength + 2;
      } while (pos < requireClrReference(bytes).length);
      this.value = strings; this.quality = 0xc0;
    } else this.quality = 0;
  }
  getWriteValue(): ValueUSIntArray {
    const bytes: number[] = [];
    for (const item of requireClrReference(this.value)) {
      const encoded = encodeText(item, this.encoding);
      if (encoded.length > this.maxLength) throw Object.assign(new RangeError("Encoded string array element exceeds its declared byte capacity. (Parameter 'Value')"),
        { name: 'ArgumentOutOfRangeException', paramName: 'Value' });
      const storage = new Array<number>(this.maxLength + 2).fill(0);
      storage[0] = this.maxLength; storage[1] = encoded.length & 255;
      for (let i = 0; i < encoded.length; i++) {
        storage[i + 2] = encoded[i];
      }
      bytes.push(...storage);
    }
    return new ValueUSIntArray(bytes);
  }
  setStringEncoding(encoding: string | null): void { this.encoding = encoding; }
  toString(): string {
    const values = requireClrReference(this.value);
    return PlcTag.resultString(this, `<Value type ="StringArray" size="${values.length}">${values.map(item => `<Value>${item ?? ''}</Value>`).join('')}</Value>`);
  }
}
