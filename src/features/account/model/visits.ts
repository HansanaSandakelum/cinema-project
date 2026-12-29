import type { Booking } from '@/features/booking';
import {
  addDays,
  formatDayMonth,
  formatWeekday,
  minutesOfDay,
  toCinemaDate,
} from '@/shared/lib/dates';

const EVENING = 17 * 60;

export interface Visits {
  /** Paid and not over yet, the next one first. */
  upcoming: Booking[];
  /** Paid and over, the last one first. */
  past: Booking[];
  /** Waiting for the payment, cancelled or refunded. Failed payments were never a booking. */
  other: Booking[];
}

export function sortVisits(bookings: readonly Booking[], now: number): Visits {
  const newestFirst = [...bookings].sort((a, b) =>
    b.showtime.startsAt.localeCompare(a.showtime.startsAt),
  );
  const paid = newestFirst.filter(({ status }) => status === 'paid');
  const isOver = ({ showtime }: Booking) => Date.parse(showtime.endsAt) <= now;
  return {
    upcoming: paid.filter((booking) => !isOver(booking)).reverse(),
    past: paid.filter(isOver),
    other: newestFirst.filter(({ status }) => !['paid', 'failed'].includes(status)),
  };
}

/** A word for a day that is close, or a date like "Friday 2 January". */
export function dayOf(
  startsAt: string,
  now: number,
): { word: 'today' | 'tonight' | 'tomorrow' } | { date: string } {
  const date = toCinemaDate(startsAt);
  const today = toCinemaDate(new Date(now));
  if (date === today) return { word: minutesOfDay(startsAt) >= EVENING ? 'tonight' : 'today' };
  if (date === addDays(today, 1)) return { word: 'tomorrow' };
  return { date: `${formatWeekday(date, 'long')} ${formatDayMonth(date)}` };
}
