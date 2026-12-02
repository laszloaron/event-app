export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const ZONE = "Europe/Budapest";

export const fromNow = (ms: number): Date => new Date(Date.now() + ms);

/** The wall-clock parts of a moment in a time zone. */
export function parts(date: Date, zone = ZONE): Record<"year" | "month" | "day" | "hour" | "minute", string> {
  const list = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(list.map((p) => [p.type, p.value])) as ReturnType<typeof parts>;
}
export const isoDay = (date: Date): string => { const p = parts(date); return `${p.year}-${p.month}-${p.day}`; };
export const clock = (date: Date, zone = ZONE): string => { const p = parts(date, zone); return `${p.hour}:${p.minute}`; };
/** Value for a datetime-local input. */
export const inputValue = (date: Date): string => `${isoDay(date)}T${clock(date)}`;

/** A Budapest wall-clock time, `days` days after today. */
export function dayAt(days: number, hour: number, minute = 0): Date {
  const p = parts(new Date());
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day + days, hour, minute);
  const q = parts(new Date(wall));
  const offset = Date.UTC(+q.year, +q.month - 1, +q.day, +q.hour, +q.minute) - wall;
  return new Date(wall - offset);
}
/** Minutes left today in Budapest. */
export const minutesLeftToday = (): number => (dayAt(1, 0).getTime() - Date.now()) / MINUTE;

/** Days until the Saturday of "this weekend" (0 on Saturday, -1 on Sunday). */
export function daysToSaturday(): number {
  const weekday = new Date(`${isoDay(new Date())}T12:00:00Z`).getUTCDay();
  return weekday === 0 ? -1 : 6 - weekday;
}
/** A future moment inside this weekend (Saturday-Sunday, Budapest time). */
export function thisWeekend(): Date {
  const days = daysToSaturday();
  return days > 0 ? dayAt(days, 12) : fromNow(20 * MINUTE);
}
