import * as z from 'zod';
import { formatSchema } from '@/features/showtimes';
import { fromCinemaTime, minutesOfDay, toCinemaDate, type CinemaDate } from '@/shared/lib/dates';
import { priceInput, priceText } from '../../common/inputs';
import type { AdminShowtime, ShowtimeInput } from './schemas';

const clock = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const showingFormSchema = z.object({
  movieId: z.string().min(1),
  day: z.iso.date(),
  /** "19:15", in Colombo. */
  startsAt: z.string().regex(clock),
  format: formatSchema,
  standard: priceInput,
  premium: priceInput,
});
/** A new showing cannot start in the past. */
export const newShowingSchema = showingFormSchema.refine(
  ({ day, startsAt }) => new Date(startOf(day, startsAt) ?? 0).getTime() > Date.now(),
  { path: ['startsAt'] },
);
export type ShowingValues = z.input<typeof showingFormSchema>;

/** The moment that a day and a clock time stand for, or undefined while they are not complete. */
export function startOf(day: string, time: string): string | undefined {
  const match = clock.exec(time);
  if (!match || !z.iso.date().safeParse(day).success) return undefined;
  return fromCinemaTime(day, Number(match[1]) * 60 + Number(match[2]));
}

/** "19:15" */
export function clockOf(at: string): string {
  const minutes = minutesOfDay(at);
  const two = (value: number) => String(value).padStart(2, '0');
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
}

export const valuesOf = (showing: AdminShowtime): ShowingValues => ({
  movieId: showing.movieId,
  day: toCinemaDate(showing.startsAt),
  startsAt: clockOf(showing.startsAt),
  format: showing.format,
  standard: priceText(showing.prices.standard),
  premium: priceText(showing.prices.premium),
});

/** A new showing starts with the prices of the latest one, so that nobody types them each time. */
export const newValues = (day: CinemaDate, latest: AdminShowtime | undefined): ShowingValues => ({
  movieId: '',
  day,
  startsAt: '',
  format: '2D',
  standard: priceText(latest?.prices.standard),
  premium: priceText(latest?.prices.premium),
});

export const toShowtimeInput = (
  { day, startsAt, standard, premium, ...rest }: z.output<typeof showingFormSchema>,
  hallId: string,
): ShowtimeInput => ({
  ...rest,
  hallId,
  // The schema has checked both, so there is always a moment.
  startsAt: startOf(day, startsAt) ?? '',
  prices: { standard, premium },
});
