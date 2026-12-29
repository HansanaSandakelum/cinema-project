import * as z from 'zod';
import { memberSchema, pointsEntrySchema } from '@/features/account';
import { bookingSchema } from '@/features/booking';

export const adminMemberSchema = memberSchema.extend({
  joinedAt: z.iso.date(),
  visits: z.int().min(0),
});
export const adminMemberDetailSchema = adminMemberSchema.extend({
  bookings: z.array(bookingSchema),
  pointsHistory: z.array(pointsEntrySchema),
});
export const pointsChangeSchema = z.object({
  /** Below zero takes points away. */
  change: z.int().refine((value) => value !== 0),
  reason: z.string().trim().min(1),
});

export type AdminMember = z.infer<typeof adminMemberSchema>;
export type AdminMemberDetail = z.infer<typeof adminMemberDetailSchema>;
export type PointsChange = z.infer<typeof pointsChangeSchema>;
