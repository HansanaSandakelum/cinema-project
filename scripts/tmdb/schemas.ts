import * as z from 'zod';

/** Only the TMDB fields that are used. Checked on 28 December 2026. */
export const tmdbListSchema = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      adult: z.boolean(),
      poster_path: z.string().nullable(),
      release_date: z.string().optional(),
    }),
  ),
});

export const tmdbDetailsSchema = z.object({
  id: z.number(),
  adult: z.boolean(),
  title: z.string(),
  original_title: z.string(),
  original_language: z.string(),
  overview: z.string().nullable(),
  genres: z.array(z.object({ name: z.string() })),
  origin_country: z.array(z.string()).default([]),
  runtime: z.number().nullable(),
  release_date: z.string(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  credits: z.object({
    cast: z.array(
      z.object({ name: z.string(), character: z.string().nullish(), order: z.number() }),
    ),
    crew: z.array(z.object({ name: z.string(), job: z.string() })),
  }),
  videos: z.object({
    results: z.array(
      z.object({ site: z.string(), type: z.string(), key: z.string(), official: z.boolean() }),
    ),
  }),
  release_dates: z.object({
    results: z.array(
      z.object({
        iso_3166_1: z.string(),
        release_dates: z.array(z.object({ certification: z.string(), release_date: z.string() })),
      }),
    ),
  }),
});

export type TmdbDetails = z.infer<typeof tmdbDetailsSchema>;
