import {
  CLEANING_MINUTES,
  copyWeekInputSchema,
  findClash,
  hallFreeAt,
  showtimeInputSchema,
  showtimeUpdateSchema,
  type AdminShowtime,
  type AdminToday,
  type Attention,
  type ShowtimeInput,
} from '@/features/admin';
import {
  addDays,
  formatTime,
  fromCinemaTime,
  minutesOfDay,
  toCinemaDate,
  type CinemaDate,
} from '@/shared/lib/dates';
import { addMoney, rupees, type Money } from '@/shared/lib/money';
import { DAYS_ON_SALE } from '../db/seed';
import { db, nextId } from '../db/store';
import type { MockShowtime } from '../db/types';
import { layout } from '../fixtures/hall';
import { undoBooking } from '../logic/bookings';
import { soldSeats, toShowtime } from '../logic/seats';
import { MockError } from '../server/MockError';
import { currentStaff, found, route, toFullList } from '../server/route';

/** Sample food spend for each person who has no booking in the mock data. */
const CROWD_FOOD = 330;
const LATE_SHOW_FROM = 21 * 60;
const LOW_STOCK = 20;

const onSale = () => db().showtimes.filter((showtime) => !showtime.removed);
const showingsOn = (date: CinemaDate) =>
  onSale()
    .filter((showtime) => toCinemaDate(showtime.startsAt) === date)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
const paidFor = (showtime: MockShowtime) =>
  db().bookings.filter(({ showtimeId, status }) => showtimeId === showtime.id && status === 'paid');
const findMovie = (id: string) =>
  found(
    db().movies.find((movie) => movie.id === id),
    'movie',
  );
const findShowtime = (id: string) =>
  found(
    onSale().find((showtime) => showtime.id === id),
    'showing',
  );

const toAdminShowtime = (showtime: MockShowtime): AdminShowtime => ({
  ...toShowtime(db(), showtime),
  hallFreeAt: hallFreeAt(showtime),
  prices: showtime.prices,
  seatsSold: soldSeats(db(), showtime).size,
  seatsTotal: layout.length,
});

function ticketSales(showtime: MockShowtime): Money {
  const sold = soldSeats(db(), showtime);
  return addMoney(
    ...layout.filter((seat) => sold.has(seat.id)).map((seat) => showtime.prices[seat.type]),
  );
}

function attention(): Attention[] {
  const items: Attention[] = [];
  const asked = db()
    .bookings.flatMap((booking) => booking.refundRequestedAt ?? [])
    .sort();
  if (asked[0]) items.push({ kind: 'refund_requests', count: asked.length, oldestAt: asked[0] });
  for (const { id, name, stock } of db().food) {
    if (stock !== null && stock > 0 && stock < LOW_STOCK) {
      items.push({ kind: 'low_stock', foodId: id, name, stock });
    }
  }
  const today = toCinemaDate(new Date());
  for (let offset = 0; offset < DAYS_ON_SALE; offset++) {
    const date = addDays(today, offset);
    const last = showingsOn(date).at(-1);
    if (!last || minutesOfDay(last.startsAt) < LATE_SHOW_FROM) {
      items.push({ kind: 'no_late_show', date });
    }
  }
  return items;
}

function today(date: CinemaDate): AdminToday {
  const showings = showingsOn(date).map((showtime) => {
    const { id, title, posterUrl } = findMovie(showtime.movieId);
    return {
      showtime: toAdminShowtime(showtime),
      movie: { id, title, posterUrl },
      sales: ticketSales(showtime),
      food: addMoney(
        rupees(showtime.crowd.length * CROWD_FOOD),
        ...paidFor(showtime).flatMap((booking) =>
          booking.food.map(({ price, quantity }) => ({
            ...price,
            amount: price.amount * quantity,
          })),
        ),
      ),
    };
  });
  return {
    date,
    seatsSold: showings.reduce((sum, { showtime }) => sum + showtime.seatsSold, 0),
    seatsTotal: showings.length * layout.length,
    ticketSales: addMoney(...showings.map(({ sales }) => sales)),
    foodSales: addMoney(...showings.map(({ food }) => food)),
    newMembers: db().members.filter((member) => member.joinedAt === date).length,
    showings: showings.map(({ food: _food, ...showing }) => showing),
    attention: attention(),
  };
}

/** Adds the end time and refuses a showing that overlaps another one. */
function plan(input: ShowtimeInput, id?: string): ShowtimeInput & { endsAt: string } {
  const movie = findMovie(input.movieId);
  if (!movie.durationMin) {
    throw new MockError('VALIDATION_FAILED', 'The movie has no length', {
      movieId: 'Add the length of this movie first.',
    });
  }
  const end = new Date(input.startsAt).getTime() + movie.durationMin * 60_000;
  const slot = { ...input, endsAt: new Date(end).toISOString() };
  const clash = findClash({ ...slot, id }, onSale());
  if (clash) {
    const { title } = findMovie(clash.movieId);
    const text = `Overlaps ${title} at ${formatTime(clash.startsAt)}, or its ${CLEANING_MINUTES} minutes of cleaning.`;
    throw new MockError('SCHEDULE_CLASH', text, { startsAt: text });
  }
  return slot;
}

function add(input: ShowtimeInput): MockShowtime {
  const showtime: MockShowtime = { ...plan(input), id: nextId('st'), crowd: [] };
  db().showtimes.push(showtime);
  return showtime;
}

function remove(showtime: MockShowtime) {
  const bookings = paidFor(showtime);
  bookings.forEach((booking) => undoBooking(db(), booking, 'refunded'));
  // Each person in the crowd counts as one booking.
  const refundedBookings = bookings.length + showtime.crowd.length;
  showtime.crowd = [];
  showtime.removed = true;
  return { refundedBookings };
}

function copyWeek(from: CinemaDate) {
  const week = Array.from({ length: 7 }, (_, index) => showingsOn(addDays(from, index))).flat();
  let created = 0;
  for (const { movieId, hallId, startsAt, format, prices } of week) {
    const date = addDays(toCinemaDate(startsAt), 7);
    const moved = fromCinemaTime(date, minutesOfDay(startsAt));
    try {
      add({ movieId, hallId, startsAt: moved, format, prices });
      created++;
    } catch (error) {
      if (!(error instanceof MockError && error.code === 'SCHEDULE_CLASH')) throw error;
    }
  }
  return { created, skipped: week.length - created };
}

const schedule = { staff: 'schedule' } as const;

export const adminDayHandlers = [
  route('get', '/admin/me', () => currentStaff(), { staff: 'any' }),
  route('get', '/admin/today', ({ query }) => today(query('date') ?? toCinemaDate(new Date())), {
    staff: 'today',
  }),
  route(
    'get',
    '/admin/showtimes',
    ({ query }) => {
      const from = query('from') ?? toCinemaDate(new Date());
      const to = query('to') ?? addDays(from, 6);
      const items = onSale()
        .filter(({ startsAt }) => toCinemaDate(startsAt) >= from && toCinemaDate(startsAt) <= to)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      return toFullList(items.map(toAdminShowtime));
    },
    schedule,
  ),
  route(
    'post',
    '/admin/showtimes',
    async ({ body }) => toAdminShowtime(add(await body(showtimeInputSchema))),
    schedule,
  ),
  route(
    'post',
    '/admin/showtimes/copy-week',
    async ({ body }) => copyWeek((await body(copyWeekInputSchema)).from),
    schedule,
  ),
  route(
    'patch',
    '/admin/showtimes/:id',
    async ({ param, body }) => {
      const changes = await body(showtimeUpdateSchema);
      const showtime = findShowtime(param('id'));
      const { movieId, hallId, startsAt, format, prices } = { ...showtime, ...changes };
      const next = plan({ movieId, hallId, startsAt, format, prices }, showtime.id);
      return toAdminShowtime(Object.assign(showtime, next));
    },
    schedule,
  ),
  route(
    'delete',
    '/admin/showtimes/:id',
    ({ param }) => remove(findShowtime(param('id'))),
    schedule,
  ),
];
