import { daysBetween, minutesOfDay, toCinemaDate, type CinemaDate } from '@/shared/lib/dates';

const HOUR = 60;
/** The axis always covers at least 9 am to midnight. */
const LEAST = { from: 9 * HOUR, to: 24 * HOUR };

/** Minutes after the midnight that starts `day`. A show that ends after midnight passes 1440. */
export const minutesInto = (day: CinemaDate, at: string): number =>
  daysBetween(day, toCinemaDate(at)) * 24 * HOUR + minutesOfDay(at);

export interface Axis {
  from: number;
  to: number;
}

/** One axis for the whole week, wide enough for its first and last showing. */
export function axisFor(times: readonly { start: number; free: number }[]): Axis {
  const first = Math.min(LEAST.from, ...times.map(({ start }) => start));
  const last = Math.max(LEAST.to, ...times.map(({ free }) => free));
  return { from: Math.floor(first / HOUR) * HOUR, to: last };
}

const percent = (value: number) => `${Number((value * 100).toFixed(2))}%`;

/** Where something stands on the axis, for `left` and `width`. */
export const place = ({ from, to }: Axis, start: number, end: number) => ({
  left: percent((start - from) / (to - from)),
  width: percent((end - start) / (to - from)),
});

/** Every second full hour on the axis, as minutes. */
export function hourMarks({ from, to }: Axis): number[] {
  const marks: number[] = [];
  for (let at = Math.ceil(from / (2 * HOUR)) * 2 * HOUR; at <= to - HOUR / 2; at += 2 * HOUR) {
    marks.push(at);
  }
  return marks;
}
