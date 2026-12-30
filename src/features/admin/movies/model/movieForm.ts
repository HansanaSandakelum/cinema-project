import * as z from 'zod';
import { movieStatusSchema } from '@/features/movies';
import { toCinemaDate } from '@/shared/lib/dates';
import { listInput, optionalText, wholeNumberInput } from '../../common/inputs';
import type { AdminMovie, MovieInput } from './schemas';

/** One person on each line: "Name, role". */
const castInput = z.string().transform((text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name = '', ...role] = line.split(',');
      return { name: name.trim(), role: role.join(',').trim() };
    })
    .filter(({ name }) => name),
);

const link = z.url({ protocol: /^https$/ });

export const movieFormSchema = (before?: AdminMovie) =>
  z.object({
    posterUrl: z.string(),
    backdropUrl: z.string(),
    title: z.string().trim().min(1),
    originalTitle: optionalText(before?.originalTitle),
    status: movieStatusSchema,
    releaseDate: z.iso.date(),
    language: z.string().trim().min(1),
    subtitles: listInput,
    genres: listInput.pipe(z.array(z.string()).min(1)),
    originCountry: z.string().length(2),
    durationMin: wholeNumberInput(1).refine((value) => value !== null || !before?.durationMin),
    ageRating: optionalText(before?.ageRating),
    director: optionalText(before?.director),
    trailerUrl: before?.trailerUrl
      ? z.string().trim().pipe(link)
      : z.union([z.literal(''), z.string().trim().pipe(link)]),
    synopsis: z.string().trim(),
    cast: castInput,
    featured: z.boolean(),
  });
export type MovieValues = z.input<ReturnType<typeof movieFormSchema>>;

export const movieValues = (movie?: AdminMovie): MovieValues => ({
  posterUrl: movie?.posterUrl ?? '',
  backdropUrl: movie?.backdropUrl ?? '',
  title: movie?.title ?? '',
  originalTitle: movie?.originalTitle ?? '',
  status: movie?.status ?? 'coming_soon',
  releaseDate: movie?.releaseDate ?? toCinemaDate(new Date()),
  language: movie?.language ?? '',
  subtitles: movie?.subtitles.join(', ') ?? '',
  genres: movie?.genres.join(', ') ?? '',
  originCountry: movie?.originCountry ?? 'LK',
  durationMin: movie?.durationMin ? String(movie.durationMin) : '',
  ageRating: movie?.ageRating ?? '',
  director: movie?.director ?? '',
  trailerUrl: movie?.trailerUrl ?? '',
  synopsis: movie?.synopsis ?? '',
  cast: movie?.cast.map(({ name, role }) => (role ? `${name}, ${role}` : name)).join('\n') ?? '',
  featured: movie?.featured ?? false,
});

/** Facts that nobody knows yet are left out. */
export const toMovieInput = (values: z.output<ReturnType<typeof movieFormSchema>>): MovieInput => ({
  ...values,
  originalTitle: values.originalTitle || undefined,
  durationMin: values.durationMin ?? undefined,
  ageRating: values.ageRating || undefined,
  director: values.director || undefined,
  trailerUrl: values.trailerUrl || undefined,
  posterUrl: values.posterUrl || undefined,
  backdropUrl: values.backdropUrl || undefined,
});

/** Where most movies here come from. The country of the open movie is added when it is missing. */
const usual = ['LK', 'IN', 'US', 'GB', 'KR', 'JP', 'CN', 'FR', 'AU', 'CA'];
const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
export const countryOptions = (current?: string) =>
  [...new Set([...usual, ...(current ? [current] : [])])].map((value) => ({
    value,
    label: countryNames.of(value) ?? value,
  }));
