import * as z from 'zod';
import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import {
  movieSchema,
  type MovieOrigin,
  type MovieStatus,
  type ReminderInput,
} from '../model/schemas';

export interface MovieFilters {
  status?: MovieStatus | undefined;
  language?: string | undefined;
  genre?: string | undefined;
  origin?: MovieOrigin | undefined;
  q?: string | undefined;
}

export const getMovies = (filters: MovieFilters = {}, signal?: AbortSignal) =>
  apiRequest('/movies', { schema: listOf(movieSchema), query: { ...filters }, signal });

export const getMovie = (slug: string, signal?: AbortSignal) =>
  apiRequest(`/movies/${encodeURIComponent(slug)}`, { schema: movieSchema, signal });

export const createReminder = (input: ReminderInput) =>
  apiRequest('/reminders', { method: 'POST', body: input, schema: z.undefined() });
