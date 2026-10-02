// Port of Alarming/S7CommPlusAlarmTextFormatter.cs. LGPL-3.0-or-later.
// Culture data is generated from .NET; formatting runs entirely in Node.
import { Ids } from '../constants.js';
import type { S7CommPlusAlarmAssociatedValue } from './alarm-associated-value.js';
import type { S7CommPlusAlarmAssociatedValues } from './alarm-associated-values.js';
import { formatGeneral, formatExponential, roundAwayFromZero, invariantNumberCulture, type NumberCulture } from '../internal/number-format.js';
import { numberCultures } from '../internal/number-cultures.js';
export class AlarmTextPlaceholder {
  constructor(readonly index: number, readonly elementType: string | null, readonly widthText: string,
    readonly precisionText: string, readonly format: string, readonly end: number,
    readonly isTextList: boolean, readonly textListName: string) {}
}

export class S7CommPlusAlarmTextFormatter {
  static readonly maxTextListRecursionDepth = 8;
  static format(text: string | null, associatedValues: S7CommPlusAlarmAssociatedValues | null, languageId: number,
    textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null = null): string {
    if (!text || associatedValues === null) return text ?? '';
    return this.formatWithCulture(text, associatedValues, languageId, this.getCulture(languageId), textListResolver);
  }
  static getCulture(languageId: number): NumberCulture {
    if (!Number.isInteger(languageId) || languageId <= 0 || languageId > 2147483647) throw new RangeError('Culture ID must be a positive Int32');
    return numberCultures[languageId] ?? invariantNumberCulture;
  }
  /** Formatting core with explicit number symbols, also used for recursive text lists. */
  static formatWithCulture(text: string | null, associatedValues: S7CommPlusAlarmAssociatedValues | null, languageId: number,
    culture: NumberCulture, textListResolver: ((name: string, value: bigint, languageId: number) => string | null) | null = null,
    recursionDepth = 0): string {
    if (!text || associatedValues === null) return text ?? '';
    let builder = '', copiedUntil = 0, searchFrom = 0;
    while (searchFrom < text.length) {
      const start = text.indexOf('@', searchFrom); if (start < 0) break;
      const placeholder = this.tryParsePlaceholder(text, start);
      if (placeholder === null) { searchFrom = start + 1; continue; }
      const originalBlock = text.slice(start, placeholder.end), value = associatedValues.getValue(placeholder.index);
      const packed = placeholder.elementType === null ? { success: false, value: 0 }
        : associatedValues.tryGetPackedStandardInteger(placeholder.index, placeholder.elementType);
      if (placeholder.isTextList) {
        let textListValue: string | null;
        if (packed.success) textListValue = textListResolver?.(placeholder.textListName, BigInt(packed.value), languageId) ?? null;
        else {
          if (value === null) { searchFrom = placeholder.end; continue; }
          textListValue = textListResolver?.(placeholder.textListName, BigInt(value.getIntegerByElementType(placeholder.elementType ?? this.getElementType(value))), languageId) ?? null;
        }
        if (textListValue === null) { searchFrom = placeholder.end; continue; }
        if (recursionDepth < this.maxTextListRecursionDepth)
          textListValue = this.formatWithCulture(textListValue, associatedValues, languageId, culture, textListResolver, recursionDepth + 1);
        builder += text.slice(copiedUntil, start) + textListValue;
        copiedUntil = placeholder.end; searchFrom = placeholder.end; continue;
      }
      if (value === null && !packed.success) { searchFrom = placeholder.end; continue; }
      const elementType = placeholder.elementType ?? this.getElementType(value!);
      const padChar = placeholder.widthText.startsWith('0') ? '0' : ' ';
      const width = this.parseOptionalInt(placeholder.widthText) ?? 0, precision = this.parseOptionalInt(placeholder.precisionText);
      const replacement = packed.success
        ? this.formatPackedStandardValue(associatedValues, placeholder.index, packed.value, elementType, placeholder.format, width, precision, padChar, culture, originalBlock)
        : this.formatValue(value!, elementType, placeholder.format, width, precision, padChar, culture, originalBlock);
      builder += text.slice(copiedUntil, start) + replacement; copiedUntil = placeholder.end; searchFrom = placeholder.end;
    }
    return copiedUntil === 0 ? text : builder + text.slice(copiedUntil);
  }
  static formatValue(value: S7CommPlusAlarmAssociatedValue, elementType: string, format: string, width: number,
    precision: number | null, padChar: string, culture: NumberCulture, originalBlock: string): string {
    switch (format) {
      case 'd': return this.formatDecimalSigned(this.makeSigned(value.getIntegerByElementType(elementType), elementType), width, padChar);
      case 'u': return this.formatDecimalUnsigned(value.getIntegerByElementType(elementType), width, padChar);
      case 'x': case 'X': return this.formatHex(value.getIntegerByElementType(elementType), width);
      case 'b': return this.formatBinary(value.getIntegerByElementType(elementType), width);
      case 'f': return 'RXDO'.includes(elementType) ? this.formatFloatingPoint(value.getRealByElementType(elementType), precision, width, padChar, culture) : originalBlock;
      case 's': return value.isString ? this.applyMinimumLength(value.getString(), width, padChar) : this.formatAsString(value.getIntegerByElementType(elementType), width, padChar);
      default: return originalBlock;
    }
  }
  static formatPackedStandardValue(values: S7CommPlusAlarmAssociatedValues, position: number, value: number, elementType: string,
    format: string, width: number, precision: number | null, padChar: string, culture: NumberCulture, originalBlock: string): string {
    switch (format) {
      case 'd': return this.formatDecimalSigned(this.makeSigned(value, elementType), width, padChar);
      case 'u': return this.formatDecimalUnsigned(value, width, padChar);
      case 'x': case 'X': return this.formatHex(value, width);
      case 'b': return this.formatBinary(value, width);
      case 'f': {
        if (!'RXDO'.includes(elementType)) return originalBlock;
        const real = values.tryGetPackedStandardReal(position, elementType);
        return real.success ? this.formatFloatingPoint(real.value, precision, width, padChar, culture) : originalBlock;
      }
      case 's': return this.formatAsString(value, width, padChar);
      default: return originalBlock;
    }
  }
  static tryParsePlaceholder(text: string, start: number): AlarmTextPlaceholder | null {
    let pos = start + 1;
    const isDigit = (value: string | undefined): boolean => value !== undefined && /^\p{Nd}$/u.test(value);
    if (pos >= text.length || !isDigit(text[pos])) return null;
    const indexStart = pos;
    while (pos < text.length && isDigit(text[pos])) pos++;
    const index = this.parseOptionalInt(text.slice(indexStart, pos));
    if (index === null) return null;
    let elementType: string | null = null;
    if (pos < text.length && this.isElementType(text[pos])) elementType = text[pos++];
    if (pos >= text.length || text[pos] !== '%') return null;
    pos++;
    const widthStart = pos;
    while (pos < text.length && isDigit(text[pos])) pos++;
    const widthText = text.slice(widthStart, pos);
    let precisionText = '';
    if (pos < text.length && text[pos] === '.') {
      pos++; const precisionStart = pos;
      while (pos < text.length && isDigit(text[pos])) pos++;
      precisionText = text.slice(precisionStart, pos);
    }
    if (pos >= text.length) return null;
    if (text[pos] === 't' && pos + 1 < text.length && text[pos + 1] === '#') {
      const end = text.indexOf('@', pos + 2);
      if (end < 0) return null;
      return new AlarmTextPlaceholder(index, elementType, widthText, precisionText, '\0', end + 1, true, text.slice(pos + 2, end));
    }
    if (!this.isDisplayFormat(text[pos])) return null;
    const format = text[pos++];
    if (pos >= text.length || text[pos] !== '@') return null;
    return new AlarmTextPlaceholder(index, elementType, widthText, precisionText, format, pos + 1, false, '');
  }
  private static isElementType(value: string): boolean { return 'BCDIORTWXY'.includes(value); }
  private static isDisplayFormat(value: string): boolean { return 'bdfsuXx'.includes(value); }
  static parseOptionalInt(value: string): number | null {
    if (!/^[0-9]+$/.test(value)) return null;
    const result = Number(value); return Number.isInteger(result) && result <= 2147483647 ? result : null;
  }
  static formatBinary(value: number, width: number): string { return '2#' + this.makeBitString(value).padStart(width, '0'); }
  static formatFloatingPoint(value: number, precision: number | null, width: number, padChar: string, culture: NumberCulture): string {
    let text = this.getENumber(value, precision ?? 6, width <= 0 ? 12 : width, culture);
    if (width <= 0) return text;
    if (value >= 0 || padChar === ' ') return text.padStart(width, padChar);
    text = text.slice(1); width--;
    return '-' + text.padStart(width, padChar);
  }
  static getENumber(value: number, decimals: number, positiveNumbers: number, culture: NumberCulture): string {
    if (value > 1) {
      if (value > 10 ** positiveNumbers) return formatExponential(value, decimals, culture);
      return formatGeneral(roundAwayFromZero(value, decimals), culture);
    }
    if (value > -1) {
      const rounded = roundAwayFromZero(value, decimals);
      if (rounded > 0) return formatGeneral(rounded, culture);
      if (value === 0) return (Object.is(value, -0) ? culture.negativeSign : '') + '0' + culture.decimalSeparator + '0';
      return formatExponential(value, decimals, culture);
    }
    if (value < -(10 ** positiveNumbers)) return formatExponential(value, decimals, culture);
    return formatGeneral(roundAwayFromZero(value, decimals), culture);
  }
  static formatDecimalSigned(value: number, width: number, padChar: string): string {
    if (value >= 0 || padChar === ' ') return String(value).padStart(width, padChar);
    value = (-value) | 0; // Preserve unchecked Int32 negation, including Int32.MinValue.
    if (width > 0) width--;
    return '-' + String(value).padStart(width, padChar);
  }
  static formatDecimalUnsigned(value: number, width: number, padChar: string): string { return String(value >>> 0).padStart(width, padChar); }
  static formatHex(value: number, width: number): string { return '16#' + (value >>> 0).toString(16).toUpperCase().padStart(width, '0'); }
  static formatAsString(value: number, width: number, padChar: string): string { return this.getStringOfValue(value).padStart(width, padChar); }
  static applyMinimumLength(value: string, length: number, padChar: string): string { return length <= value.length ? value : value.padStart(length, padChar); }
  static getElementType(value: S7CommPlusAlarmAssociatedValue): string {
    switch (value.typeInfo) {
      case Ids.TI_BOOL: return 'B';
      case Ids.TI_BYTE: case Ids.TI_CHAR: case Ids.TI_USINT: case Ids.TI_SINT: return 'Y';
      case Ids.TI_WORD: case Ids.TI_UINT: case Ids.TI_WCHAR: return 'W';
      case Ids.TI_INT: return 'I';
      case Ids.TI_DWORD: case Ids.TI_UDINT: return 'X';
      case Ids.TI_DINT: return 'D';
      case Ids.TI_REAL: return 'R';
      case Ids.TI_LREAL: return 'O';
      case Ids.TI_STRING: case Ids.TI_WSTRING: return 'T';
      default: return value.typeInfo > Ids.TI_STRING_START && value.typeInfo <= Ids.TI_WSTRING_END ? 'T' : 'X';
    }
  }
  static getStringOfValue(value: number): string {
    const chars = [' ', ' ', ' ', ' '];
    for (let i = 3; i >= 0; i--) {
      const raw = (value >>> ((3 - i) * 8)) & 255;
      if (raw >= 32 && (raw <= 126 || raw >= 160)) chars[i] = String.fromCharCode(raw);
    }
    return chars.join('').replace(/^[\u0009-\u000d\u0085\p{Z}]+|[\u0009-\u000d\u0085\p{Z}]+$/gu, '');
  }
  static makeSigned(value: number, elementType: string): number {
    switch (this.getElementTypeLength(elementType)) {
      case 1: if ((value & 0x80) !== 0) return value | -256; break;
      case 2: if ((value & 0x8000) !== 0) return value | -65536; break;
      case 3: if ((value & 0x800000) !== 0) return value | -16777216; break;
    }
    return value;
  }
  static getElementTypeLength(elementType: string): number {
    switch (elementType) { case 'B': case 'Y': case 'C': return 1; case 'W': case 'I': return 2; case 'X': case 'D': case 'R': return 4; case 'O': return 8; default: return 0; }
  }
  static makeBitString(value: number): string { return (value >>> 0).toString(2); }
}
