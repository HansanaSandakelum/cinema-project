import * as z from 'zod';
import { mobileSchema } from '@/shared/lib/phone';

export const movieStatusSchema = z.enum(['showing', 'coming_soon', 'ended']);

/** Facts that are not known yet are left out. They are never invented. */
export const movieSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string().min(1),
  /** The title in its own script, when that differs. */
  originalTitle: z.string().optional(),
  synopsis: z.string(),
  /** The first genre decides the category on the movies page. */
  genres: z.array(z.string()).min(1),
  language: z.string(),
  subtitles: z.array(z.string()),
  /** Always present once a movie can be scheduled. */
  durationMin: z.int().positive().optional(),
  ageRating: z.string().optional(),
  releaseDate: z.iso.date(),
  /** Two-letter country code. LK makes a movie local. */
  originCountry: z.string().length(2),
  status: movieStatusSchema,
  posterUrl: z.string().optional(),
  backdropUrl: z.string().optional(),
  trailerUrl: z.url().optional(),
  cast: z.array(z.object({ name: z.string(), role: z.string() })),
  director: z.string().optional(),
  featured: z.boolean(),
});

export type Movie = z.infer<typeof movieSchema>;
export type MovieStatus = z.infer<typeof movieStatusSchema>;
export type MovieOrigin = 'local' | 'international';

export const reminderInputSchema = z.object({ movieId: z.string(), mobile: mobileSchema });
export type ReminderInput = z.infer<typeof reminderInputSchema>;
