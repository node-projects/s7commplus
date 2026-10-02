// Port of Alarming/S7CommPlusAlarmAssociatedValues.cs. LGPL-3.0-or-later.
import { EOL } from 'node:os';
import { requireClrReference } from '../internal/clr-reference.js';
import { Ids } from '../constants.js';
import { Utils } from '../core/utils.js';
import { readClrArrayElement } from '../internal/clr-array.js';
import { decodeTextRange } from '../internal/text-encoding.js';
import type { ValueBlob, ValueBlobArray } from '../core/blob-values.js';
import { S7CommPlusAlarmAssociatedValue } from './alarm-associated-value.js';

export class S7CommPlusAlarmAssociatedValues {
  sd1: S7CommPlusAlarmAssociatedValue | null = null;
  sd2: S7CommPlusAlarmAssociatedValue | null = null;
  sd3: S7CommPlusAlarmAssociatedValue | null = null;
  sd4: S7CommPlusAlarmAssociatedValue | null = null;
  sd5: S7CommPlusAlarmAssociatedValue | null = null;
  sd6: S7CommPlusAlarmAssociatedValue | null = null;
  sd7: S7CommPlusAlarmAssociatedValue | null = null;
  sd8: S7CommPlusAlarmAssociatedValue | null = null;
  sd9: S7CommPlusAlarmAssociatedValue | null = null;
  sd10: S7CommPlusAlarmAssociatedValue | null = null;
  private packedStandardAssociatedValues: Buffer | null = null;
  getValue(sdIndex: number): S7CommPlusAlarmAssociatedValue | null {
    switch (sdIndex) {
      case 1: return this.sd1; case 2: return this.sd2; case 3: return this.sd3; case 4: return this.sd4; case 5: return this.sd5;
      case 6: return this.sd6; case 7: return this.sd7; case 8: return this.sd8; case 9: return this.sd9; case 10: return this.sd10;
      default: return null;
    }
  }
  private setSdValue(value: S7CommPlusAlarmAssociatedValue, index: number): void {
    switch (index) {
      case 1: this.sd1 = value; break; case 2: this.sd2 = value; break; case 3: this.sd3 = value; break; case 4: this.sd4 = value; break; case 5: this.sd5 = value; break;
      case 6: this.sd6 = value; break; case 7: this.sd7 = value; break; case 8: this.sd8 = value; break; case 9: this.sd9 = value; break; case 10: this.sd10 = value; break;
    }
  }
  toString(): string {
    let text = '<S7CommPlusAlarmAssociatedValues>' + EOL;
    for (let i = 1; i <= 10; i++) text += `<SD_${i}>${this.getValue(i)?.toString() ?? ''}</SD_${i}>${EOL}`;
    return text + '</S7CommPlusAlarmAssociatedValues>' + EOL;
  }
  tryGetPackedStandardInteger(position: number, elementType: string): { success: boolean; value: number } {
    const bytes = this.packedStandardAssociatedValues, length = S7CommPlusAlarmAssociatedValues.getElementTypeLength(elementType);
    if (bytes === null || position <= 0 || length <= 0 || position * length > bytes.length) return { success: false, value: 0 };
    let value = 0;
    for (let i = (position - 1) * length; i < position * length; i++) value = (value << 8) | bytes[i];
    return { success: true, value };
  }
  tryGetPackedStandardReal(position: number, elementType: string): { success: boolean; value: number } {
    const bytes = this.packedStandardAssociatedValues, length = S7CommPlusAlarmAssociatedValues.getElementTypeLength(elementType);
    if (bytes === null || position <= 0 || (length !== 4 && length !== 8) || position * length > bytes.length) return { success: false, value: 0 };
    const start = (position - 1) * length;
    return { success: true, value: length === 8 ? bytes.readDoubleBE(start) : bytes.readFloatBE(start) };
  }
  private static getElementTypeLength(elementType: string): number {
    switch (elementType) { case 'B': case 'Y': case 'C': return 1; case 'W': case 'I': return 2; case 'X': case 'D': case 'R': return 4; case 'O': return 8; default: return 0; }
  }
  private trySetPackedStandardAssociatedValues(blobs: (ValueBlob | null)[] | null): void {
    if (blobs === null || blobs.length < 2 || blobs.some(blob => requireClrReference(blob).blobRootId !== 0)) return;
    const bytes = requireClrReference(blobs[1]).getValue(); if (bytes == null || bytes.length === 0) return;
    this.packedStandardAssociatedValues = Buffer.from(bytes);
  }
  static fromValueBlob(blob: ValueBlobArray): S7CommPlusAlarmAssociatedValues {
    const av = new S7CommPlusAlarmAssociatedValues(), blobs = blob.getValue();
    av.trySetPackedStandardAssociatedValues(blobs);
    let index = 0;
    for (const element of requireClrReference(blobs)) {
      const b = requireClrReference(element);
      const bytes = b.getValue(), value = new S7CommPlusAlarmAssociatedValue(b.blobRootId);
      // Unknown type-information blobs are skipped without reading their payload, as in C#.
      let recognized = true;
      switch (b.blobRootId) {
        case Ids.TI_BOOL: value.setBool(readClrArrayElement(bytes, 0) !== 0); break;
        case Ids.TI_BYTE: case Ids.TI_USINT: value.setInt(BigInt(readClrArrayElement(bytes, 0))); break;
        case Ids.TI_CHAR: value.setString(decodeTextRange(bytes, 0, 1, 'latin1')); break;
        case Ids.TI_WORD: case Ids.TI_UINT: value.setInt(BigInt(Utils.getUInt16(requireClrReference(bytes), 0))); break;
        case Ids.TI_INT: value.setInt(BigInt(Utils.getInt16(requireClrReference(bytes), 0))); break;
        case Ids.TI_DWORD: case Ids.TI_UDINT: value.setInt(BigInt(Utils.getUInt32(requireClrReference(bytes), 0))); break;
        case Ids.TI_DINT: value.setInt(BigInt(Utils.getInt32(requireClrReference(bytes), 0))); break;
        case Ids.TI_REAL: value.setReal(Utils.getFloat(requireClrReference(bytes), 0)); break;
        case Ids.TI_LREAL: value.setReal(Utils.getDouble(requireClrReference(bytes), 0)); break;
        case Ids.TI_SINT: value.setInt(BigInt((readClrArrayElement(bytes, 0) << 24) >> 24)); break;
        case Ids.TI_WCHAR: value.setString(String.fromCharCode(Utils.getUInt16(requireClrReference(bytes), 0))); break;
        default:
          if (b.blobRootId > Ids.TI_STRING_START && b.blobRootId <= Ids.TI_STRING_END) {
            const length = readClrArrayElement(bytes, 1); value.typeInfo = Ids.TI_STRING; value.setString(decodeTextRange(bytes, 2, length, 'latin1'));
          } else if (b.blobRootId > Ids.TI_WSTRING_START && b.blobRootId <= Ids.TI_WSTRING_END) {
            const length = Utils.getUInt16(requireClrReference(bytes), 2); value.typeInfo = Ids.TI_WSTRING; value.setString(decodeTextRange(bytes, 4, length * 2, 'utf-16be'));
          } else recognized = false;
      }
      if (recognized) av.setSdValue(value, index);
      if (++index > 10) break;
    }
    return av;
  }
}
