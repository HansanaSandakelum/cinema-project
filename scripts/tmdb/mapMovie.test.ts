import { expect, test } from 'vitest';
import { chooseMovies } from '@/mocks/fixtures/movies';
import { mapMovie, withUniqueSlugs } from './mapMovie';
import type { TmdbDetails } from './schemas';

/** Made-up movie in the shape TMDB sends. */
const details: TmdbDetails = {
  id: 7,
  adult: false,
  title: 'The Sea’s Edge',
  original_title: 'කඩල',
  original_language: 'si',
  overview: 'A story.',
  genres: [{ name: 'Drama' }],
  origin_country: ['IN', 'LK'],
  runtime: 118,
  release_date: '2026-11-01',
  poster_path: '/p.jpg',
  backdrop_path: '/b.jpg',
  credits: {
    cast: [
      { name: 'Second', character: null, order: 1 },
      { name: 'First', character: 'Lead', order: 0 },
    ],
    crew: [
      { name: 'A', job: 'Director' },
      { name: 'X', job: 'Editor' },
      { name: 'B', job: 'Director' },
    ],
  },
  videos: {
    results: [
      { site: 'YouTube', type: 'Teaser', key: 'no', official: true },
      { site: 'YouTube', type: 'Trailer', key: 'fan', official: false },
      { site: 'YouTube', type: 'Trailer', key: 'yes', official: true },
    ],
  },
  release_dates: {
    results: [
      { iso_3166_1: 'US', release_dates: [{ certification: 'R', release_date: '2026-10-01' }] },
      {
        iso_3166_1: 'LK',
        release_dates: [{ certification: '', release_date: '2026-12-05T00:00:00.000Z' }],
      },
    ],
  },
};

test('maps a TMDB movie to our shape', () => {
  expect(mapMovie(details, 'showing')).toEqual({
    id: 'tmdb-7',
    slug: 'the-seas-edge',
    title: 'The Sea’s Edge',
    originalTitle: 'කඩල',
    synopsis: 'A story.',
    genres: ['Drama'],
    language: 'Sinhala',
    subtitles: [],
    durationMin: 118,
    releaseDate: '2026-12-05',
    originCountry: 'LK',
    status: 'showing',
    posterUrl: 'https://image.tmdb.org/t/p/w500/p.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/w1280/b.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=yes',
    cast: [
      { name: 'First', role: 'Lead' },
      { name: 'Second', role: '' },
    ],
    director: 'A, B',
    featured: false,
  });
});

test('leaves out what is unknown, and does not borrow a rating from another country', () => {
  const movie = mapMovie(
    {
      ...details,
      original_title: details.title,
      backdrop_path: null,
      videos: { results: [] },
      credits: { cast: [], crew: [] },
      release_dates: { results: details.release_dates.results.slice(0, 1) },
    },
    'showing',
  );
  for (const field of ['originalTitle', 'backdropUrl', 'trailerUrl', 'director', 'ageRating']) {
    expect(movie).not.toHaveProperty(field);
  }
  expect(movie?.releaseDate).toBe('2026-11-01');
});

test.each([
  ['adult', { adult: true }],
  ['no poster', { poster_path: null }],
  ['no length', { runtime: 0 }],
  ['no genre', { genres: [] }],
  ['no country', { origin_country: [] }],
  ['no date', { release_date: '', release_dates: { results: [] } }],
])('skips a movie: %s', (_, change) => {
  expect(mapMovie({ ...details, ...change }, 'showing')).toBeUndefined();
});

test('gives movies with the same title different addresses', () => {
  const movie = mapMovie(details, 'showing')!;
  const slugs = withUniqueSlugs([movie, { ...movie, id: 'tmdb-8' }]).map(({ slug }) => slug);
  expect(slugs).toEqual(['the-seas-edge', 'the-seas-edge-8']);
});

test('the site uses the generated movies, or the supplied ones when the file is missing or bad', () => {
  const movie = mapMovie(details, 'showing')!;
  expect(chooseMovies([movie])).toEqual([movie]);
  expect(chooseMovies(undefined)).toHaveLength(7);
  expect(chooseMovies([{ broken: true }])).toHaveLength(7);
  expect(chooseMovies([])).toHaveLength(7);
});
