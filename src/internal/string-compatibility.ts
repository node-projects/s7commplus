import { ordinalCaseMap } from './ordinal-case-map.js';

/** Canonical key for C# ordinal case-insensitive dictionaries. Unlike JavaScript
 * uppercasing, ordinal comparison does not expand ligatures or sharp S. */
export function ordinalIgnoreCaseKey(value: string): string {
  let key = '';
  for (const character of value) {
    const code = character.codePointAt(0)!;
    key += String.fromCodePoint(ordinalCaseMap[code] ?? code);
  }
  return key;
}

/** Equivalent to System.String.IsNullOrWhiteSpace, whose whitespace set differs
 * from JavaScript trim(): U+0085 is whitespace and U+FEFF is not. */
export function isNullOrWhiteSpace(value: string | null | undefined): boolean {
  return value == null || /^[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]*$/.test(value);
}

/** System.String.TrimStart uses Char.IsWhiteSpace, retaining U+FEFF. */
export function trimStartClr(value: string): string {
  return value.replace(/^[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+/, '');
}

/** Int32.TryParse with NumberStyles.Integer and InvariantCulture. */
export function tryParseInvariantInt32(value: string | null | undefined): number | null {
  if (value == null || !/^[\u0009-\u000d ]*[+-]?[0-9]+[\u0009-\u000d ]*\0*$/.test(value)) return null;
  const number = Number(value.replace(/\0+$/, ''));
  return Number.isInteger(number) && number >= -0x80000000 && number <= 0x7fffffff ? number === 0 ? 0 : number : null;
}

/** UInt32.TryParse with invariant Integer or HexNumber styles. */
export function tryParseInvariantUInt32(value: string | null | undefined, hexadecimal = false): number | null {
  const grammar = hexadecimal ? /^[\u0009-\u000d ]*[0-9a-fA-F]+[\u0009-\u000d ]*\0*$/
    : /^[\u0009-\u000d ]*[+-]?[0-9]+[\u0009-\u000d ]*\0*$/;
  if (value == null || !grammar.test(value)) return null;
  const text = value.replace(/\0+$/, '');
  const number = hexadecimal ? Number.parseInt(text, 16) : Number(text);
  return Number.isInteger(number) && number >= 0 && number <= 0xffffffff ? number === 0 ? 0 : number : null;
}
