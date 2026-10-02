// Port of Alarming/S7CommPlusAlarmAssociatedValues.cs scalar class. LGPL-3.0-or-later.
import { Ids } from '../constants.js';
import { formatGeneral, invariantNumberCulture } from '../internal/number-format.js';

export class S7CommPlusAlarmAssociatedValue {
  private valueBool = false;
  private valueInt = 0n;
  private valueReal = 0;
  private valueString: string | null = null;
  constructor(public typeInfo: number) {}
  setBool(value: boolean): void { this.valueBool = value; }
  setInt(value: bigint): void { this.valueInt = value; }
  setReal(value: number): void { this.valueReal = value; }
  setString(value: string | null): void { this.valueString = value; }
  get isString(): boolean { return [Ids.TI_CHAR, Ids.TI_WCHAR, Ids.TI_STRING, Ids.TI_WSTRING].some(id => id === this.typeInfo); }
  get isReal(): boolean { return this.typeInfo === Ids.TI_REAL || this.typeInfo === Ids.TI_LREAL; }
  getString(): string { return this.valueString ?? ''; }
  getReal(): number { return this.isReal ? this.valueReal : Number(this.getSignedInteger()); }
  getIntegerByElementType(elementType: string): number {
    switch (elementType) {
      case 'B': return this.valueBool ? 1 : Number(this.getUnsignedInteger() & 1n);
      case 'Y': case 'C': return Number(this.getUnsignedInteger() & 255n);
      case 'W': case 'I': return Number(this.getUnsignedInteger() & 65535n);
      default: return Number(BigInt.asIntN(32, this.getUnsignedInteger()));
    }
  }
  getRealByElementType(elementType: string): number { return elementType === 'O' || this.isReal ? this.valueReal : this.getIntegerByElementType(elementType); }
  getSignedInteger(): bigint {
    switch (this.typeInfo) {
      case Ids.TI_BOOL: return this.valueBool ? 1n : 0n;
      case Ids.TI_BYTE: case Ids.TI_USINT: return BigInt.asIntN(8, this.valueInt);
      case Ids.TI_WORD: case Ids.TI_UINT: return BigInt.asIntN(16, this.valueInt);
      case Ids.TI_DWORD: case Ids.TI_UDINT: return BigInt.asIntN(32, this.valueInt);
      case Ids.TI_REAL: case Ids.TI_LREAL: return this.convertReal(false);
      default: return this.valueInt;
    }
  }
  getUnsignedInteger(): bigint {
    switch (this.typeInfo) {
      case Ids.TI_BOOL: return this.valueBool ? 1n : 0n;
      case Ids.TI_BYTE: case Ids.TI_USINT: case Ids.TI_SINT: return BigInt.asUintN(8, this.valueInt);
      case Ids.TI_WORD: case Ids.TI_UINT: case Ids.TI_INT: return BigInt.asUintN(16, this.valueInt);
      case Ids.TI_DWORD: case Ids.TI_UDINT: case Ids.TI_DINT: return BigInt.asUintN(32, this.valueInt);
      case Ids.TI_REAL: case Ids.TI_LREAL: return this.convertReal(true);
      default: return this.valueInt < 0n ? 0n : this.valueInt;
    }
  }
  private convertReal(unsigned: boolean): bigint {
    const value = this.valueReal;
    if (!Number.isFinite(value)) throw new RangeError('Integer conversion overflow');
    const floor = Math.floor(value), fraction = value - floor;
    const rounded = fraction < 0.5 ? floor : fraction > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
    const integer = BigInt(rounded), min = unsigned ? 0n : -(1n << 63n), max = (1n << BigInt(unsigned ? 64 : 63)) - 1n;
    if (integer < min || integer > max) throw new RangeError('Integer conversion overflow');
    return integer;
  }
  toString(): string | null {
    if (this.isString) return this.valueString;
    if (this.isReal) return formatGeneral(this.valueReal, invariantNumberCulture);
    if (this.typeInfo === Ids.TI_BOOL) return this.valueBool ? 'True' : 'False';
    if ([Ids.TI_BYTE, Ids.TI_WORD, Ids.TI_INT, Ids.TI_DWORD, Ids.TI_DINT, Ids.TI_USINT, Ids.TI_UINT, Ids.TI_UDINT, Ids.TI_SINT].some(id => id === this.typeInfo)) return String(this.valueInt);
    return '';
  }
}
