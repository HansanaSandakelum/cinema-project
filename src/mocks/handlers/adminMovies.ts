import { movieInputSchema, movieUpdateSchema, type AdminMovie } from '@/features/admin';
import type { Movie } from '@/features/movies';
import { addDays, toCinemaDate } from '@/shared/lib/dates';
import { slugify } from '@/shared/lib/slugify';
import { db, nextId } from '../db/store';
import { MockError } from '../server/MockError';
import { byId, route, toFullList } from '../server/route';

function toAdminMovie(movie: Movie): AdminMovie {
  const from = toCinemaDate(new Date());
  const to = addDays(from, 6);
  const showingsThisWeek = db().showtimes.filter(({ movieId, startsAt, removed }) => {
    const date = toCinemaDate(startsAt);
    return movieId === movie.id && !removed && date >= from && date <= to;
  }).length;
  return { ...movie, showingsThisWeek };
}

const movies = { staff: 'movies' } as const;
export const adminMoviesHandlers = [
  route('get', '/admin/movies', () => toFullList(db().movies.map(toAdminMovie)), movies),
  route(
    'post',
    '/admin/movies',
    async ({ body }) => {
      const input = await body(movieInputSchema);
      const id = nextId('mov');
      const slug = slugify(input.title) || id;
      const isUsed = db().movies.some((movie) => movie.slug === slug);
      const movie: Movie = { ...input, id, slug: isUsed ? `${slug}-${id.slice(-4)}` : slug };
      db().movies.push(movie);
      return toAdminMovie(movie);
    },
    movies,
  ),
  route(
    'patch',
    '/admin/movies/:id',
    async ({ param, body }) => {
      const changes = await body(movieUpdateSchema);
      return toAdminMovie(Object.assign(byId(db().movies, param('id'), 'movie'), changes));
    },
    movies,
  ),
  route(
    'post',
    '/admin/uploads',
    async ({ form }) => {
      const file = (await form()).get('file');
      if (!file || typeof file === 'string' || !file.type.startsWith('image/')) {
        throw new MockError('VALIDATION_FAILED', 'Not a picture', {
          file: 'Choose a JPG, PNG or WebP picture.',
        });
      }
      return { url: await toDataUrl(file) };
    },
    movies,
  ),
];

/** A real server stores the file and returns its address. Here the address holds the picture. */
async function toDataUrl(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:${file.type};base64,${btoa(binary)}`;
}
