import { advertiseInputSchema, jobApplicationSchema } from '@/features/company';
import { matchesOrigin, movieStatusSchema, reminderInputSchema } from '@/features/movies';
import { contactMessageSchema } from '@/features/visit';
import { toCinemaDate } from '@/shared/lib/dates';
import { db } from '../db/store';
import { hall } from '../fixtures/hall';
import { GIVEAWAY_ID } from '../fixtures/offers';
import { pages } from '../fixtures/pages';
import { toSeatMap, toShowtime } from '../logic/seats';
import { MockError } from '../server/MockError';
import { found, requireMember, route, toFullList } from '../server/route';

const same = (value: string, wanted: string | undefined) =>
  !wanted || value.toLowerCase() === wanted.toLowerCase();
const findShowtime = (id: string) =>
  found(
    db().showtimes.find((showtime) => showtime.id === id && !showtime.removed),
    'showing',
  );

const movies = [
  route('get', '/movies', ({ query }) => {
    const q = query('q')?.trim().toLowerCase();
    const status = movieStatusSchema.optional().catch(undefined).parse(query('status'));
    const wanted = query('origin');
    const origin = wanted === 'local' || wanted === 'international' ? wanted : undefined;
    return toFullList(
      db().movies.filter(
        (movie) =>
          (status ? movie.status === status : movie.status !== 'ended') &&
          same(movie.language, query('language')) &&
          (!query('genre') || movie.genres.some((genre) => same(genre, query('genre')))) &&
          matchesOrigin(movie, origin) &&
          (!q || `${movie.title} ${movie.originalTitle ?? ''}`.toLowerCase().includes(q)),
      ),
    );
  }),
  route('get', '/movies/:slug', ({ param }) =>
    found(
      db().movies.find((movie) => movie.slug === param('slug')),
      'movie',
    ),
  ),
  route('post', '/reminders', async ({ body }) => {
    const { movieId, mobile } = await body(reminderInputSchema);
    found(
      db().movies.find((movie) => movie.id === movieId),
      'movie',
    );
    const key = `${movieId}:${mobile}`;
    if (!db().reminders.includes(key)) db().reminders.push(key);
  }),
];

const showtimes = [
  route('get', '/showtimes', ({ query }) => {
    const from = query('from') ?? toCinemaDate(new Date());
    const to = query('to') ?? from;
    const items = db()
      .showtimes.filter((showtime) => {
        const date = toCinemaDate(showtime.startsAt);
        return (
          !showtime.removed &&
          date >= from &&
          date <= to &&
          (!query('movieId') || showtime.movieId === query('movieId'))
        );
      })
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    return toFullList(items.map((showtime) => toShowtime(db(), showtime)));
  }),
  route('get', '/showtimes/:id', ({ param }) => toShowtime(db(), findShowtime(param('id')))),
  route('get', '/showtimes/:id/seats', ({ param }) => toSeatMap(db(), findShowtime(param('id')))),
];

const cinema = [
  route('get', '/halls', () => toFullList([hall])),
  route('get', '/offers', () => {
    const now = new Date().toISOString();
    const open = db().offers.filter((offer) => !offer.endsAt || offer.endsAt > now);
    return toFullList(open.map(({ timesUsed: _timesUsed, ...offer }) => offer));
  }),
  route('get', '/food', () =>
    toFullList(
      db()
        .food.filter((item) => item.soldAt !== 'counter')
        .map(({ stock: _stock, soldAt: _soldAt, ...item }) => item),
    ),
  ),
  route('get', '/pages/:slug', ({ param }) =>
    found(
      pages.find((page) => page.slug === param('slug')),
      'page',
    ),
  ),
  route('post', '/giveaways/:id/entries', ({ param }) => {
    const member = requireMember();
    if (param('id') !== GIVEAWAY_ID) throw new MockError('NOT_FOUND', 'No such giveaway');
    if (!db().giveawayEntries.includes(member.id)) db().giveawayEntries.push(member.id);
  }),
];

/** These only check the form. A test site has nobody to send a message to. */
const forms = [
  route('post', '/contact', async ({ body }) => void (await body(contactMessageSchema))),
  route('post', '/advertise', async ({ body }) => void (await body(advertiseInputSchema))),
  route('post', '/job-applications', async ({ body }) => void (await body(jobApplicationSchema))),
];

export const contentHandlers = [...movies, ...showtimes, ...cinema, ...forms];
