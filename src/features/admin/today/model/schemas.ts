import * as z from 'zod';
import { movieSchema } from '@/features/movies';
import { moneySchema } from '@/shared/lib/money';
import { adminShowtimeSchema } from '../../schedule/model/schemas';

/** Data, not sentences, so that each language can write its own. */
export const attentionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('refund_requests'),
    count: z.int().positive(),
    oldestAt: z.iso.datetime(),
  }),
  z.object({
    kind: z.literal('low_stock'),
    foodId: z.string(),
    name: z.string(),
    stock: z.int().min(0),
  }),
  z.object({ kind: z.literal('no_late_show'), date: z.iso.date() }),
]);

export const adminTodaySchema = z.object({
  date: z.iso.date(),
  seatsSold: z.int().min(0),
  seatsTotal: z.int().min(0),
  ticketSales: moneySchema,
  foodSales: moneySchema,
  newMembers: z.int().min(0),
  showings: z.array(
    z.object({
      showtime: adminShowtimeSchema,
      movie: movieSchema.pick({ id: true, title: true, posterUrl: true }),
      sales: moneySchema,
    }),
  ),
  attention: z.array(attentionSchema),
});
export type AdminToday = z.infer<typeof adminTodaySchema>;
export type Attention = z.infer<typeof attentionSchema>;
