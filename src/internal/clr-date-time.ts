/** Six-argument DateTime constructor, returning exact Gregorian 100 ns ticks. */
export function createClrDateTime(year: number, month: number, day: number,
  hour = 0, minute = 0, second = 0): bigint {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = leap ? [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335, 366]
    : [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
  if (!Number.isInteger(year) || year < 1 || year > 9999 || !Number.isInteger(month) || month < 1 || month > 12
    || !Number.isInteger(day) || day < 1 || day > days[month] - days[month - 1]) {
    throw Object.assign(new RangeError('Year, Month, and Day parameters describe an un-representable DateTime.'), { name: 'ArgumentOutOfRangeException' });
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59
    || !Number.isInteger(second) || second < 0 || second > 59) {
    throw Object.assign(new RangeError('Hour, Minute, and Second parameters describe an un-representable DateTime.'), { name: 'ArgumentOutOfRangeException' });
  }
  const previous = year - 1;
  const dateDays = previous * 365 + Math.trunc(previous / 4) - Math.trunc(previous / 100) + Math.trunc(previous / 400)
    + days[month - 1] + day - 1;
  return BigInt(dateDays) * 864000000000n + BigInt(hour * 3600 + minute * 60 + second) * 10000000n;
}
