import * as z from 'zod';
import { mobileSchema } from '@/shared/lib/phone';

export const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  mobile: mobileSchema,
  email: z.email().optional(),
  birthday: z.iso.date().optional(),
  cardNumber: z.string(),
  points: z.int().min(0),
  notifyNewTickets: z.boolean(),
});
export const memberUpdateSchema = memberSchema
  .pick({ name: true, email: true, birthday: true, notifyNewTickets: true })
  .partial();

export const pointsEntrySchema = z.object({
  id: z.string(),
  description: z.string(),
  date: z.iso.date(),
  /** Below zero when points were spent. */
  change: z.int(),
  balance: z.int().min(0),
});

export type Member = z.infer<typeof memberSchema>;
export type MemberUpdate = z.infer<typeof memberUpdateSchema>;
export type PointsEntry = z.infer<typeof pointsEntrySchema>;
