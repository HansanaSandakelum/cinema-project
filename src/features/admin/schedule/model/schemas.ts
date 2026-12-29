import * as z from 'zod';
import { formatSchema, showtimeSchema } from '@/features/showtimes';
import { moneySchema } from '@/shared/lib/money';

const pricesSchema = z.object({ standard: moneySchema, premium: moneySchema });

export const adminShowtimeSchema = showtimeSchema.extend({
  /** When cleaning ends and the next showing may start. */
  hallFreeAt: z.iso.datetime(),
  prices: pricesSchema,
  seatsSold: z.int().min(0),
  seatsTotal: z.int().positive(),
});
export const showtimeInputSchema = z.object({
  movieId: z.string(),
  hallId: z.string(),
  startsAt: z.iso.datetime(),
  format: formatSchema,
  prices: pricesSchema,
});
export const showtimeUpdateSchema = showtimeInputSchema.partial();
export const removedShowtimeSchema = z.object({ refundedBookings: z.int().min(0) });
export const copyWeekInputSchema = z.object({ from: z.iso.date() });
export const copyWeekResultSchema = z.object({
  created: z.int().min(0),
  /** Showings that would have overlapped one that is already there. */
  skipped: z.int().min(0),
});

export type AdminShowtime = z.infer<typeof adminShowtimeSchema>;
export type ShowtimeInput = z.infer<typeof showtimeInputSchema>;
export type ShowtimeUpdate = z.infer<typeof showtimeUpdateSchema>;
