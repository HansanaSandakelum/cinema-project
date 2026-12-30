import { expect, test } from 'vitest';
import { upcomingByDay, type Showtime } from '@/features/showtimes';
import { fromCinemaTime } from '@/shared/lib/dates';
import { rupees } from '@/shared/lib/money';
import { catalogue } from './catalogue';
import { firstSlot, homeDays, nextDayWith, openingDay, slotsOf, SOON } from './homeDays';
import type { Movie } from './schemas';
import { movieFactsForSearch } from './structuredData';
import { trailerEmbedUrl } from './trailer';

const movie = (id: string, more: Partial<Movie> = {}): Movie => ({
  id,
  slug: id,
  title: id,
  synopsis: '',
  genres: ['Drama'],
  language: 'English',
  subtitles: [],
  releaseDate: '2026-12-01',
  originCountry: 'US',
  status: 'showing',
  cast: [],
  featured: false,
  ...more,
});
const showing = (movieId: string, date: string, hour: number, more: Partial<Showtime> = {}) => ({
  id: `${movieId}-${date}-${hour}`,
  movieId,
  hallId: 'hall-1',
  startsAt: fromCinemaTime(date, hour * 60),
  endsAt: fromCinemaTime(date, hour * 60 + 100),
  format: '2D' as const,
  availability: 'available' as const,
  priceFrom: rupees(1200),
  ...more,
});
const at = (date: string, hour: number) => Date.parse(fromCinemaTime(date, hour * 60));

const FRI = '2026-12-25';
const SAT = '2026-12-26';
const tamilFromIndia = movie('tamil', { language: 'Tamil', originCountry: 'IN' });
const lankan = movie('lankan', { language: 'Sinhala', originCountry: 'LK' });
const action = movie('action', { genres: ['Action', 'Drama'], originalTitle: 'එදා රෑ' });
const late = movie('late', { status: 'coming_soon', releaseDate: '2027-02-12' });
const early = movie('early', { status: 'coming_soon', releaseDate: '2027-02-05' });
const movies = [tamilFromIndia, lankan, action, late, early];
const showings = [
  showing('action', FRI, 19),
  showing('tamil', FRI, 10),
  showing('action', FRI, 14),
  showing('lankan', SAT, 10),
  // 11 pm in Colombo is still Friday there, although some places are on another date.
  showing('tamil', FRI, 23),
];

test('strips are showings in time order, so a movie can appear twice', () => {
  const ids = slotsOf(FRI, movies, showings).map((slot) => slot.movie.id);
  expect(ids).toEqual(['tamil', 'action', 'action', 'tamil']);
});

test('local is decided by the country and never by the language', () => {
  expect(slotsOf(FRI, movies, showings, 'local')).toEqual([]);
  expect(slotsOf(SAT, movies, showings, 'local')).toHaveLength(1);
  expect(slotsOf(FRI, movies, showings, 'international')).toHaveLength(4);
});

test('the soon tile holds the movies that are coming, nearest first', () => {
  expect(slotsOf(SOON, movies, showings).map(({ id }) => id)).toEqual(['early', 'late']);
});

test('the next showing that has not started is open first', () => {
  const slots = slotsOf(FRI, movies, showings);
  expect(firstSlot(slots, at(FRI, 12))?.id).toBe(`action-${FRI}-14`);
  expect(firstSlot(slots, at(SAT, 1))?.id).toBe(slots[0]?.id);
  expect(firstSlot([], 0)).toBeUndefined();
});

test('the page opens on tomorrow when everything today has started', () => {
  expect(openingDay(FRI, showings, at(FRI, 22))).toBe(FRI);
  expect(openingDay(FRI, showings, at(FRI, 23))).toBe(SAT);
});

test('an empty day points to the next day with a movie, and then to an earlier one', () => {
  const days = homeDays(FRI);
  expect(days).toHaveLength(6);
  expect(nextDayWith(days, FRI, (day) => day === SAT)).toBe(SAT);
  expect(nextDayWith(days, SOON, (day) => day === FRI)).toBe(FRI);
  expect(nextDayWith(days, FRI, () => false)).toBeUndefined();
});

test('upcoming showings leave out what has started', () => {
  const days = upcomingByDay(showings, at(FRI, 14));
  expect(days.map(({ date, showings: list }) => [date, list.length])).toEqual([
    [FRI, 2],
    [SAT, 1],
  ]);
});

test('a movie appears once, under its first genre, and empty groups are left out', () => {
  const all = catalogue(movies, showings, {}, 0);
  expect(all.map(({ category }) => category)).toEqual(['Drama', 'Action']);
  expect(all.flatMap(({ items }) => items)).toHaveLength(5);
});

test('filters work together', () => {
  const found = (filters: Parameters<typeof catalogue>[2]) =>
    catalogue(movies, showings, filters, 0).flatMap(({ items }) => items.map((i) => i.movie.id));
  expect(found({ category: 'Drama', language: 'Tamil' })).toEqual(['tamil']);
  expect(found({ day: SAT })).toEqual(['lankan']);
  expect(found({ day: 'soon' })).toEqual(['late', 'early']);
  expect(found({ q: ' එදා ' })).toEqual(['action']);
  expect(found({ q: 'nothing' })).toEqual([]);
});

test('only YouTube trailers play inside the page', () => {
  expect(trailerEmbedUrl('https://www.youtube.com/watch?v=ab-C_1')).toContain('/embed/ab-C_1?');
  expect(trailerEmbedUrl('https://youtu.be/abc')).toContain('youtube-nocookie.com/embed/abc');
  expect(trailerEmbedUrl('https://example.com/watch?v=abc')).toBeNull();
  expect(trailerEmbedUrl('https://youtu.be/abc/"onload')).toBeNull();
});

test('facts for search engines are whole, and leave out what is not known', () => {
  const facts = movieFactsForSearch(
    movie('king', { posterUrl: '/king.jpg', director: '[Director]', durationMin: 100 }),
    [showing('king', FRI, 19), showing('king', SAT, 19, { availability: 'sold_out' })],
    'https://cinema.example',
  );
  const [about, ...events] = JSON.parse(JSON.stringify(facts))['@graph'];
  expect(about).toMatchObject({
    '@type': 'Movie',
    url: 'https://cinema.example/movies/king',
    image: 'https://cinema.example/king.jpg',
    duration: 'PT100M',
  });
  expect(about).not.toHaveProperty('director');
  expect(about).not.toHaveProperty('actor');
  expect(events).toHaveLength(2);
  expect(events[0]).toMatchObject({
    '@type': 'ScreeningEvent',
    startDate: fromCinemaTime(FRI, 19 * 60),
    workPresented: { '@id': about['@id'] },
    offers: { price: 1200, priceCurrency: 'LKR', availability: 'https://schema.org/InStock' },
  });
  expect(events[1].offers.availability).toBe('https://schema.org/SoldOut');
  expect(JSON.stringify(facts)).not.toMatch(/"\[/);
});
