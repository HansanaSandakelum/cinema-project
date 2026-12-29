import * as z from 'zod';
import { movieSchema, type Movie } from '@/features/movies';
import { createLogger } from '@/shared/lib/logger';
import { suppliedMovies } from './suppliedMovies';

const log = createLogger('mocks');

/** Empty when `npm run movies:sync` has not been run. A missing file never breaks the build. */
const generated = import.meta.glob<unknown>('../generated/movies.json', {
  eager: true,
  import: 'default',
});

/** Real movies from TMDB when they were loaded, otherwise the seven supplied ones. */
export function chooseMovies(file: unknown): Movie[] {
  if (file === undefined) return suppliedMovies;
  const parsed = z.array(movieSchema).safeParse(file);
  if (parsed.success && parsed.data.some((movie) => movie.status === 'showing')) return parsed.data;
  log.warn('generated/movies.json cannot be used, so the supplied movies are shown');
  return suppliedMovies;
}

/** Tests always use the supplied movies, whatever is on this computer. */
export const startMovies = (): Movie[] =>
  import.meta.env.MODE === 'test' ? suppliedMovies : chooseMovies(Object.values(generated)[0]);
