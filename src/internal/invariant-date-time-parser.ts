import type { StructureDateTime } from '../plc-structure.js';

const epochTicks = 621355968000000000n, maximumTicks = 3155378975999999999n, dayTicks = 864000000000n;
const whitespace = '[\\u0009-\\u000d\\u0020\\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]';
const trimWhitespace = new RegExp(`^${whitespace}+|${whitespace}+$`, 'g');
const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const dateTime = new RegExp(`^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:([Tt]|${whitespace}+)${whitespace}*([0-9]{1,2})${whitespace}*:${whitespace}*([0-9]{1,2})(?:${whitespace}*:${whitespace}*([0-9]{1,2})(?:[.,]([0-9]+))?)?(?:${whitespace}+(AM|PM))?)?${whitespace}*(Z|GMT|[+-][0-9]{1,2}(?::[0-9]{2}|[0-9]{2})?)?$`, 'i');

/** Native invariant date parsing used in PLC metadata. Extended CLR token grammar
 * and historical timezone-rule equivalence remain in the fidelity audit. */
export class InvariantDateTimeParser {
  static tryParseRoundtrip(value: string | null): StructureDateTime | null {
    if (value === null) return null;
    let text = value.replace(trimWhitespace, ''), weekday: number | null = null;
    const dayName = /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat),\s*/i.exec(text);
    if (dayName) { weekday = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(dayName[1].toLowerCase()); text = text.slice(dayName[0].length); }
    // Named and numeric invariant dates feed the same date/time validation path.
    const named = /^([A-Za-z]+) ([0-9]{1,2}),? ([0-9]{4})(.*)$/.exec(text)
      ?? /^([0-9]{1,2}) ([A-Za-z]+) ([0-9]{4})(.*)$/.exec(text);
    if (named) {
      const monthFirst = /^[A-Za-z]/.test(named[1]);
      const monthName = named[monthFirst ? 1 : 2].toLowerCase();
      const month = months.findIndex(name => monthName === name || monthName === name.slice(0, 3)) + 1;
      if (month === 0) return null;
      text = `${named[3]}-${month}-${named[monthFirst ? 2 : 1]}${named[4]}`;
    }
    const slash = /^([0-9]{1,2})\/([0-9]{1,2})\/([0-9]{4})(.*)$/.exec(text);
    if (slash) text = `${slash[3]}-${slash[1]}-${slash[2]}${slash[4]}`;
    const match = dateTime.exec(text);
    if (!match) return null;
    if (match[4]?.toUpperCase() === 'T' && (match[5].length !== 2 || match[6].length !== 2 || (match[7] && match[7].length !== 2))) return null;
    const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
    let hour = Number(match[5] ?? 0);
    const minute = Number(match[6] ?? 0), second = Number(match[7] ?? 0);
    if (match[9]) { if (hour > 12) return null; hour = hour % 12 + (match[9].toUpperCase() === 'PM' ? 12 : 0); }
    const date = new Date(0); date.setUTCFullYear(year, month - 1, day); date.setUTCHours(hour, minute, second, 0);
    if (year < 1 || year > 9999 || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day || hour > 23 || minute > 59 || second > 59) return null;
    const fractionTicks = this.parseFraction(match[8] ?? '');
    let ticks = BigInt(date.getTime()) * 10000n + epochTicks + fractionTicks;
    if (ticks < 0n || ticks > maximumTicks) return null;
    if (weekday !== null && weekday !== new Date(date.getTime() + Number(fractionTicks / 10000n)).getUTCDay()) return null;
    const zone = match[10];
    if (!zone) return { ticks, kind: 'unspecified' };
    if (zone.toUpperCase() === 'Z' || zone.toUpperCase() === 'GMT') return { ticks, kind: 'utc' };
    const offset = /^([+-])([0-9]{1,2})(?::([0-9]{2})|([0-9]{2}))?$/.exec(zone)!;
    const hours = Number(offset[2]), minutes = Number(offset[3] ?? offset[4] ?? 0);
    if (hours > 14 || minutes > 59 || (hours === 14 && minutes !== 0)) return null;
    const zoneTicks = BigInt((hours * 60 + minutes) * (offset[1] === '-' ? -1 : 1)) * 600000000n;
    const originalTicks = ticks; ticks -= zoneTicks;
    // DateTimeParse.AdjustTimeZoneToLocal retains a special first-day path.
    const reference = originalTicks < dayTicks || ticks < 0n || ticks > maximumTicks ? originalTicks : ticks;
    ticks += this.localOffsetTicks(reference);
    if (originalTicks < dayTicks && ticks < 0n) ticks += dayTicks;
    return ticks < 0n || ticks > maximumTicks ? null : { ticks, kind: 'local' };
  }
  private static parseFraction(text: string): bigint {
    // CLR ParseFraction accumulates each digit in binary floating point, then
    // rounds to even; parsing the decimal substring as one number differs.
    let fraction = 0, decimalBase = 0.1;
    for (const digit of text) { fraction += Number(digit) * decimalBase; decimalBase *= 0.1; }
    const scaled = fraction * 10000000, lower = Math.floor(scaled), remainder = scaled - lower;
    return BigInt(remainder > 0.5 || (remainder === 0.5 && lower % 2 !== 0) ? lower + 1 : lower);
  }
  private static localOffsetTicks(ticks: bigint): bigint {
    const delta = ticks - epochTicks;
    const milliseconds = delta / 10000n - (delta < 0n && delta % 10000n !== 0n ? 1n : 0n);
    const instant = new Date(Number(milliseconds));
    if (process.platform === 'win32' && instant.getUTCFullYear() < 1900) {
      // Match the standard-offset first-day behavior observed on Windows.
      // Complete historical Windows/ICU adjustment-rule equivalence is pending.
      const january = new Date(2000, 0, 1), july = new Date(2000, 6, 1);
      return -BigInt(Math.max(january.getTimezoneOffset(), july.getTimezoneOffset())) * 600000000n;
    }
    return -BigInt(instant.getTimezoneOffset()) * 600000000n;
  }
}
