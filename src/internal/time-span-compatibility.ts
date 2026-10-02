/** System.TimeSpan's default constant format, retaining 100 ns deadline precision. */
export function formatTimeSpanMilliseconds(milliseconds: number): string {
  let ticks = BigInt(Math.trunc(milliseconds * 10000));
  const negative = ticks < 0n;
  if (negative) ticks = -ticks;
  const days = ticks / 864000000000n;
  const hours = ticks / 36000000000n % 24n;
  const minutes = ticks / 600000000n % 60n;
  const seconds = ticks / 10000000n % 60n;
  const fraction = ticks % 10000000n;
  const time = [hours, minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');
  return `${negative ? '-' : ''}${days ? `${days}.` : ''}${time}${fraction ? `.${String(fraction).padStart(7, '0')}` : ''}`;
}
