import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import type { CinemaDate } from '@/shared/lib/dates';
import { seatMapSchema, showtimeSchema } from '../model/schemas';

export interface ShowtimeFilters {
  /** First and last Colombo day, both included. */
  from: CinemaDate;
  to: CinemaDate;
  movieId?: string | undefined;
}

export const getShowtimes = (filters: ShowtimeFilters, signal?: AbortSignal) =>
  apiRequest('/showtimes', { schema: listOf(showtimeSchema), query: { ...filters }, signal });

export const getShowtime = (id: string, signal?: AbortSignal) =>
  apiRequest(`/showtimes/${encodeURIComponent(id)}`, { schema: showtimeSchema, signal });

export const getSeatMap = (showtimeId: string, signal?: AbortSignal) =>
  apiRequest(`/showtimes/${encodeURIComponent(showtimeId)}/seats`, {
    schema: seatMapSchema,
    signal,
  });
