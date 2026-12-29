import { site } from '@/config/site';

/** A calendar day at the cinema, "2026-12-28". Always a Colombo date. */
export type CinemaDate = string;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const format = (options: Intl.DateTimeFormatOptions, timeZone: string = site.timeZone) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone });

const timeFormat = format({ hour: 'numeric', minute: '2-digit', hour12: true });
const partsFormat = format({
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function cinemaParts(at: Date) {
  const parts = Object.fromEntries(partsFormat.formatToParts(at).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
    asUtc: Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second),
    ),
  };
}

const noon = (date: CinemaDate) => new Date(`${date}T12:00:00Z`);

/** The Colombo day that a moment falls on. */
export const toCinemaDate = (at: Date | string): CinemaDate => cinemaParts(new Date(at)).date;

/** Minutes after midnight in Colombo. */
export const minutesOfDay = (at: Date | string): number => cinemaParts(new Date(at)).minutes;

export const addDays = (date: CinemaDate, days: number): CinemaDate =>
  new Date(noon(date).getTime() + days * DAY).toISOString().slice(0, 10);

export const daysBetween = (from: CinemaDate, to: CinemaDate): number =>
  Math.round((noon(to).getTime() - noon(from).getTime()) / DAY);

/** The UTC moment that is `minutes` after midnight on a Colombo day. */
export function fromCinemaTime(date: CinemaDate, minutes: number): string {
  const guess = new Date(`${date}T00:00:00Z`).getTime() + minutes * MINUTE;
  const offset = cinemaParts(new Date(guess)).asUtc - guess;
  return new Date(guess - offset).toISOString();
}

/** "7:15 pm" */
export const formatTime = (at: Date | string): string =>
  timeFormat.format(new Date(at)).toLowerCase().replace(/\s/g, '\u00a0');

/** "Friday 25 December", without the comma some browsers add. */
export const formatLongDate = (date: CinemaDate): string =>
  format({ weekday: 'long', day: 'numeric', month: 'long' }, 'UTC')
    .format(noon(date))
    .replace(',', '');

/** "5 February" */
export const formatDayMonth = (date: CinemaDate): string =>
  format({ day: 'numeric', month: 'long' }, 'UTC').format(noon(date));

/** "5 Feb" */
export const formatShortDate = (date: CinemaDate): string =>
  format({ day: 'numeric', month: 'short' }, 'UTC').format(noon(date));

/** "Sat 26" */
export const formatShortDay = (date: CinemaDate): string =>
  `${formatWeekday(date)} ${Number(date.slice(8))}`;

/** "Fri" */
export const formatWeekday = (date: CinemaDate, width: 'short' | 'long' = 'short'): string =>
  format({ weekday: width }, 'UTC').format(noon(date));

/** "2h 30m" */
export const formatDuration = (minutes: number): string =>
  `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
