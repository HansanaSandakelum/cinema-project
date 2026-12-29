import { toCinemaDate, type CinemaDate } from '@/shared/lib/dates';
import type { Showtime } from './schemas';

export const hasStarted = (showing: Pick<Showtime, 'startsAt'>, now: number): boolean =>
  Date.parse(showing.startsAt) <= now;

export const canBook = (
  showing: Pick<Showtime, 'startsAt' | 'availability'>,
  now: number,
): boolean => !hasStarted(showing, now) && showing.availability !== 'sold_out';

export interface ShowingsOfDay {
  date: CinemaDate;
  showings: Showtime[];
}

/** Showings that have not started, in time order, one group for each Colombo day. */
export function upcomingByDay(showings: readonly Showtime[], now: number): ShowingsOfDay[] {
  const days = new Map<CinemaDate, Showtime[]>();
  [...showings]
    .filter((showing) => !hasStarted(showing, now))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .forEach((showing) => {
      const date = toCinemaDate(showing.startsAt);
      days.set(date, [...(days.get(date) ?? []), showing]);
    });
  return [...days].map(([date, list]) => ({ date, showings: list }));
}
