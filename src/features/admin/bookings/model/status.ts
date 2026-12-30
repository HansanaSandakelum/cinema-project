import type { StatusTone } from '@/shared/ui/StatusTag';
import type { AdminBooking, BookingFilter } from './schemas';

/** What matters most about a booking, in one word: a paid one can be used, or wait for a refund. */
export function statusOf(booking: AdminBooking): BookingFilter {
  if (booking.status !== 'paid') return booking.status;
  if (booking.refundRequestedAt) return 'refund_requested';
  return booking.checkedInAt ? 'checked_in' : 'paid';
}

export const statusTone: Record<BookingFilter, StatusTone> = {
  pending: 'highlight',
  paid: 'neutral',
  failed: 'danger',
  cancelled: 'danger',
  refunded: 'danger',
  checked_in: 'light',
  refund_requested: 'danger',
};
