import { bookingSchema } from '@/features/booking';
import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { memberSchema, pointsEntrySchema, type MemberUpdate } from '../model/schemas';

export const getMe = (signal?: AbortSignal) => apiRequest('/me', { schema: memberSchema, signal });

export const updateMe = (changes: MemberUpdate) =>
  apiRequest('/me', { method: 'PATCH', body: changes, schema: memberSchema });

export const getMyBookings = (page = 1, signal?: AbortSignal) =>
  apiRequest('/me/bookings', { schema: listOf(bookingSchema), query: { page }, signal });

export const getMyPoints = (page = 1, signal?: AbortSignal) =>
  apiRequest('/me/points', { schema: listOf(pointsEntrySchema), query: { page }, signal });
