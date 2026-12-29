import * as z from 'zod';
import { movieSchema } from '@/features/movies';

export const adminMovieSchema = movieSchema.extend({ showingsThisWeek: z.int().min(0) });
/** The server makes the id and the slug. */
export const movieInputSchema = movieSchema.omit({ id: true, slug: true });
export const movieUpdateSchema = movieInputSchema.partial();
export const uploadSchema = z.object({ url: z.string() });

export type AdminMovie = z.infer<typeof adminMovieSchema>;
export type MovieInput = z.infer<typeof movieInputSchema>;
export type MovieUpdate = z.infer<typeof movieUpdateSchema>;
