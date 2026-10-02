// Native counterparts for the .NET numeric formatting used by alarm text.
export interface NumberCulture {
  decimalSeparator: string; negativeSign: string; positiveSign: string;
  nanSymbol: string; positiveInfinitySymbol: string; negativeInfinitySymbol: string;
}
export const invariantNumberCulture: NumberCulture = {
  decimalSeparator: '.', negativeSign: '-', positiveSign: '+', nanSymbol: 'NaN', positiveInfinitySymbol: 'Infinity', negativeInfinitySymbol: '-Infinity',
};
const negative = (value: number) => value < 0 || Object.is(value, -0);
function special(value: number, culture: NumberCulture): string | null {
  return Number.isNaN(value) ? culture.nanSymbol : value === Infinity ? culture.positiveInfinitySymbol : value === -Infinity ? culture.negativeInfinitySymbol : null;
}
export function roundAwayFromZero(value: number, decimals: number): number {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 15) throw new RangeError('Rounding digits must be between 0 and 15');
  if (Math.abs(value) >= 1e16 || !Number.isFinite(value)) return value;
  const scale = 10 ** decimals, scaled = Math.abs(value * scale), whole = Math.trunc(scaled);
  const rounded = (whole + (scaled - whole >= 0.5 ? 1 : 0)) / scale;
  return negative(value) ? -rounded : rounded;
}
export function formatGeneral(value: number, culture: NumberCulture): string {
  return formatGeneralPrecision(value, culture, 17);
}
/** Single's shortest round-trip decimal and default G-format exponent limits. */
export function formatGeneralSingle(value: number, culture: NumberCulture = invariantNumberCulture): string {
  value = Math.fround(value);
  const nonfinite = special(value, culture); if (nonfinite !== null) return nonfinite;
  const abs = Math.abs(value);
  if (abs === 0) return negative(value) ? culture.negativeSign + '0' : '0';
  const bytes = Buffer.alloc(4); bytes.writeFloatBE(abs); const bits = bytes.readUInt32BE();
  // Half of the smallest subnormal ULP is 2^-150. All Single values and
  // midpoint boundaries are integers on this grid, including normal/subnormal
  // transitions, powers of two with asymmetric spacing and overflow to Infinity.
  const grid = 1n << 150n;
  const scaled = (word: number): bigint => {
    const exponent = word >>> 23, fraction = word & 0x7fffff;
    return exponent === 0 ? BigInt(fraction) << 1n : BigInt(fraction + 0x800000) << BigInt(exponent);
  };
  const exact = scaled(bits), lower = (exact + scaled(bits - 1)) >> 1n;
  const upper = (exact + (bits === 0x7f7fffff ? 1n << 278n : scaled(bits + 1))) >> 1n;
  const inclusive = (bits & 1) === 0;
  const exponent = Number(abs.toExponential().split('e')[1]);
  for (let precision = 1; precision <= 9; precision++) {
    const power = exponent - precision + 1, decimalScale = 10n ** BigInt(Math.abs(power));
    const numerator = power < 0 ? exact * decimalScale : exact;
    const denominator = power < 0 ? grid : grid * decimalScale;
    const floor = numerator / denominator;
    let chosen: bigint | undefined, distance: bigint | undefined;
    for (const coefficient of [floor, floor + 1n]) {
      const decimal = coefficient * grid * (power > 0 ? decimalScale : 1n);
      const divisor = power < 0 ? decimalScale : 1n;
      if (inclusive ? decimal < lower * divisor || decimal > upper * divisor
        : decimal <= lower * divisor || decimal >= upper * divisor) continue;
      const delta = numerator - coefficient * denominator, current = delta < 0n ? -delta : delta;
      if (distance === undefined || current < distance || current === distance && (coefficient & 1n) === 0n) {
        chosen = coefficient; distance = current;
      }
    }
    if (chosen !== undefined) {
      const text = chosen.toString(), decimalExponent = text.length - 1 + power, digits = text.replace(/0+$/, '');
      let result: string;
      if (decimalExponent < -4 || decimalExponent >= 9) {
        result = digits[0] + (digits.length > 1 ? culture.decimalSeparator + digits.slice(1) : '')
          + 'E' + (decimalExponent < 0 ? culture.negativeSign : culture.positiveSign) + String(Math.abs(decimalExponent)).padStart(2, '0');
      } else {
        const point = decimalExponent + 1;
        result = point <= 0 ? '0' + culture.decimalSeparator + '0'.repeat(-point) + digits
          : point >= digits.length ? digits + '0'.repeat(point - digits.length)
            : digits.slice(0, point) + culture.decimalSeparator + digits.slice(point);
      }
      return (negative(value) ? culture.negativeSign : '') + result;
    }
  }
  throw new Error('Single round-trip formatting failed.');
}
function formatGeneralPrecision(value: number, culture: NumberCulture, precision: number): string {
  const nonfinite = special(value, culture); if (nonfinite !== null) return nonfinite;
  const abs = Math.abs(value), exponent = abs === 0 ? 0 : Number(abs.toExponential().split('e')[1]);
  let text: string;
  if (exponent < -4 || exponent >= precision) {
    const [mantissa] = abs.toExponential().split('e');
    text = mantissa.replace('.', culture.decimalSeparator) + 'E' + (exponent < 0 ? culture.negativeSign : culture.positiveSign) + String(Math.abs(exponent)).padStart(2, '0');
  } else text = String(abs).replace('.', culture.decimalSeparator);
  return (negative(value) ? culture.negativeSign : '') + text;
}
/** Scientific formatting rounds the exact IEEE-754 value to even, as .NET does. */
export function formatExponential(value: number, decimals: number, culture: NumberCulture): string {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 999999999) throw new RangeError('Invalid precision');
  const nonfinite = special(value, culture); if (nonfinite !== null) return nonfinite;
  const abs = Math.abs(value);
  let exponent = abs === 0 ? 0 : Number(abs.toExponential().split('e')[1]);
  const bits = Buffer.alloc(8); bits.writeDoubleBE(abs);
  const raw = bits.readBigUInt64BE(), binaryExponent = Number((raw >> 52n) & 2047n);
  let numerator = raw & ((1n << 52n) - 1n), denominator = 1n;
  if (binaryExponent !== 0) numerator += 1n << 52n;
  const shift = (binaryExponent || 1) - 1023 - 52;
  if (shift >= 0) numerator <<= BigInt(shift); else denominator <<= BigInt(-shift);
  const decimalShift = decimals - exponent;
  if (decimalShift >= 0) numerator *= 10n ** BigInt(decimalShift); else denominator *= 10n ** BigInt(-decimalShift);
  let rounded = numerator / denominator;
  const remainder = numerator % denominator;
  if (remainder * 2n > denominator || (remainder * 2n === denominator && rounded % 2n !== 0n)) rounded++;
  let digits = String(rounded).padStart(decimals + 1, '0');
  if (digits.length > decimals + 1) { exponent++; digits = digits.slice(0, -1); }
  return (negative(value) ? culture.negativeSign : '') + digits[0] + (decimals ? culture.decimalSeparator + digits.slice(1) : '')
    + 'e' + (exponent < 0 ? culture.negativeSign : culture.positiveSign) + String(Math.abs(exponent)).padStart(3, '0');
}
