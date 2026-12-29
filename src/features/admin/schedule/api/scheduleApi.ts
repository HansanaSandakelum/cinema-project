import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import type { CinemaDate } from '@/shared/lib/dates';
import {
  adminShowtimeSchema,
  copyWeekResultSchema,
  removedShowtimeSchema,
  type ShowtimeInput,
  type ShowtimeUpdate,
} from '../model/schemas';

const path = (id: string) => `/admin/showtimes/${encodeURIComponent(id)}`;

export const getSchedule = (from: CinemaDate, to: CinemaDate, signal?: AbortSignal) =>
  apiRequest('/admin/showtimes', {
    schema: listOf(adminShowtimeSchema),
    query: { from, to },
    signal,
  });

export const addShowtime = (input: ShowtimeInput) =>
  apiRequest('/admin/showtimes', { method: 'POST', body: input, schema: adminShowtimeSchema });

export const updateShowtime = (id: string, changes: ShowtimeUpdate) =>
  apiRequest(path(id), { method: 'PATCH', body: changes, schema: adminShowtimeSchema });

/** Refunds everyone who has a ticket. */
export const removeShowtime = (id: string) =>
  apiRequest(path(id), { method: 'DELETE', schema: removedShowtimeSchema });

/** Copies the seven days that start on `from` to the week after. */
export const copyWeek = (from: CinemaDate) =>
  apiRequest('/admin/showtimes/copy-week', {
    method: 'POST',
    body: { from },
    schema: copyWeekResultSchema,
  });
