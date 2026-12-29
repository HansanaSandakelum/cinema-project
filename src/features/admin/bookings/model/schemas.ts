import * as z from 'zod';
import { bookingSchema, contactSchema } from '@/features/booking';

export const adminBookingSchema = bookingSchema.extend({
  contact: contactSchema,
  isMember: z.boolean(),
  checkedInAt: z.iso.datetime().optional(),
  refundRequestedAt: z.iso.datetime().optional(),
});
/** What the status filter offers. Two of these are not payment states. */
export const bookingFilterSchema = z.enum([
  'pending',
  'paid',
  'failed',
  'cancelled',
  'refunded',
  'checked_in',
  'refund_requested',
]);
export const moveSeatsInputSchema = z.object({ seatIds: z.array(z.string()).min(1) });

export type AdminBooking = z.infer<typeof adminBookingSchema>;
export type BookingFilter = z.infer<typeof bookingFilterSchema>;
