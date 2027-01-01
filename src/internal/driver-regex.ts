// Port of Internal/DriverRegex.cs. LGPL-3.0-or-later.
// CLR Regex \d operates on UTF-16 characters, excluding supplementary digits.
const decimalDigit = '(?:(?=[\\u0000-\\uffff])\\p{Decimal_Number})';
const oneDimIndex = new RegExp('^\\[(-?' + decimalDigit + '+)\\]', 'u');
const multiDimIndex = new RegExp('^\\[( ?-?' + decimalDigit + '+ ?(, ?-?' + decimalDigit + '+ ?)*)\\]', 'u');
const version = /^[^;]*;[^;]*[17][\u0009-\u000d\u0085\p{Z}]?((?:(?=[\u0000-\uffff])\p{Nd}){3})[^\n]*;[VSR](\p{Nd}{1,2}\.\p{Nd}+)(?:\n)?(?![\s\S])/iu;

export class DriverRegex {
  static singleDimensionArrayIndex(): RegExp { return oneDimIndex; }
  static multiDimensionArrayIndex(): RegExp { return multiDimIndex; }
  static sessionVersion(): RegExp { return version; }
  // Give each caller its own lastIndex for the global replacement.
  static escapedXmlCharacter(): RegExp { return /_x([0-9A-F]{4})_/g; }
}
