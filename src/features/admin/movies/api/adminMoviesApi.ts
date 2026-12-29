import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import {
  adminMovieSchema,
  uploadSchema,
  type MovieInput,
  type MovieUpdate,
} from '../model/schemas';

export const getAdminMovies = (signal?: AbortSignal) =>
  apiRequest('/admin/movies', { schema: listOf(adminMovieSchema), signal });

export const addMovie = (input: MovieInput) =>
  apiRequest('/admin/movies', { method: 'POST', body: input, schema: adminMovieSchema });

export const updateMovie = (id: string, changes: MovieUpdate) =>
  apiRequest(`/admin/movies/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: changes,
    schema: adminMovieSchema,
  });

/** Sends one picture. Put the address it returns in posterUrl or backdropUrl. */
export function uploadImage(file: File) {
  const body = new FormData();
  body.set('file', file);
  return apiRequest('/admin/uploads', { method: 'POST', body, schema: uploadSchema });
}
