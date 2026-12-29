import * as z from 'zod';
import { moneySchema } from '@/shared/lib/money';

export const availabilitySchema = z.enum(['available', 'filling', 'last_few', 'sold_out']);
export const formatSchema = z.enum(['2D', '3D']);

export const showtimeSchema = z.object({
  id: z.string(),
  movieId: z.string(),
  hallId: z.string(),
  startsAt: z.iso.datetime(),
  /** The end of the movie. Cleaning time comes after it. */
  endsAt: z.iso.datetime(),
  format: formatSchema,
  availability: availabilitySchema,
  priceFrom: moneySchema,
});

export const seatTypeSchema = z.enum(['standard', 'premium']);
export const seatStatusSchema = z.enum(['free', 'held', 'sold']);

export const seatSchema = z.object({
  /** Row and number, "F7". */
  id: z.string(),
  number: z.int().positive(),
  type: seatTypeSchema,
  status: seatStatusSchema,
  /** A wheelchair space. */
  accessible: z.boolean(),
  /** True when an aisle comes before this seat. */
  gapBefore: z.boolean(),
});

export const seatMapSchema = z.object({
  showtimeId: z.string(),
  /** The row nearest the screen comes first. */
  rows: z.array(z.object({ label: z.string(), seats: z.array(seatSchema) })),
  seatTypes: z.array(z.object({ type: seatTypeSchema, name: z.string(), price: moneySchema })),
});

export type Showtime = z.infer<typeof showtimeSchema>;
export type Availability = z.infer<typeof availabilitySchema>;
export type Seat = z.infer<typeof seatSchema>;
export type SeatType = z.infer<typeof seatTypeSchema>;
export type SeatMap = z.infer<typeof seatMapSchema>;
