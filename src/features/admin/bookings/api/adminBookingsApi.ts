import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import type { CinemaDate } from '@/shared/lib/dates';
import { adminBookingSchema, type BookingFilter } from '../model/schemas';

export interface BookingSearch {
  /** Reference, name or mobile. */
  q?: string | undefined;
  /** The day of the showing. */
  date?: CinemaDate | undefined;
  status?: BookingFilter | undefined;
  page?: number | undefined;
}

const path = (reference: string) => `/admin/bookings/${encodeURIComponent(reference)}`;
const act = (reference: string, action: string, body?: unknown) =>
  apiRequest(`${path(reference)}/${action}`, { method: 'POST', body, schema: adminBookingSchema });

export const findBookings = (search: BookingSearch, signal?: AbortSignal) =>
  apiRequest('/admin/bookings', {
    schema: listOf(adminBookingSchema),
    query: { ...search },
    signal,
  });

export const getAdminBooking = (reference: string, signal?: AbortSignal) =>
  apiRequest(path(reference), { schema: adminBookingSchema, signal });

export const checkIn = (reference: string) => act(reference, 'check-in');
export const moveSeats = (reference: string, seatIds: string[]) =>
  act(reference, 'move-seats', { seatIds });
export const refundBooking = (reference: string) => act(reference, 'refund');
