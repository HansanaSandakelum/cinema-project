import type { Movie } from '@/features/movies';
import { addDays, minutesOfDay, toCinemaDate, type CinemaDate } from '@/shared/lib/dates';
import { rupees } from '@/shared/lib/money';
import { buildDay } from '../buildDay';
import { startFood } from '../fixtures/food';
import { hall, layout } from '../fixtures/hall';
import { startMovies } from '../fixtures/movies';
import { startOffers } from '../fixtures/offers';
import { startMembers, startStaff } from '../fixtures/people';
import { steadyRandom } from './random';
import { seedBookings } from './seedBookings';
import type { MockShowtime, MockState } from './types';

export const STATE_VERSION = 4;
export const DAYS_ON_SALE = 7;
/** Sample prices. */
export const samplePrices = { standard: rupees(1200), premium: rupees(1800) };

export const showtimeId = (startsAt: string) => {
  const minutes = minutesOfDay(startsAt);
  const clock = String(Math.floor(minutes / 60) * 100 + (minutes % 60)).padStart(4, '0');
  return `st-${toCinemaDate(startsAt)}-${clock}`;
};

/** Fills between a fifth and nine tenths of the hall. Never a wheelchair space. */
function crowdFor(id: string, share = 0.2 + steadyRandom(id) * 0.7): string[] {
  return layout
    .filter((seat) => !seat.accessible && steadyRandom(`${id}:${seat.id}`) < share)
    .map((seat) => seat.id);
}

export function planShowtimes(movies: Movie[], date: CinemaDate, soldOut = -1): MockShowtime[] {
  const showing = movies.filter((movie) => movie.status === 'showing');
  return buildDay(showing, date).map((planned, index) => {
    const id = showtimeId(planned.startsAt);
    return {
      ...planned,
      id,
      hallId: hall.id,
      format: '2D',
      prices: samplePrices,
      crowd: index === soldOut ? layout.map((seat) => seat.id) : crowdFor(id),
    };
  });
}

export function createState(now = new Date()): MockState {
  const day = toCinemaDate(now);
  const movies = startMovies();
  const members = startMembers(day);
  const showtimes = Array.from({ length: DAYS_ON_SALE }, (_, index) =>
    // One sold-out showing tomorrow, so that this case is always there to see.
    planShowtimes(movies, addDays(day, index), index === 1 ? 2 : -1),
  ).flat();

  const state: MockState = {
    version: STATE_VERSION,
    day,
    counter: 4827,
    movies,
    showtimes,
    holds: [],
    bookings: [],
    bookingKeys: {},
    food: startFood(),
    offers: startOffers(),
    members,
    points: {},
    staff: startStaff(now),
    codeRequests: {},
    reminders: [],
    giveawayEntries: [],
    session: { staffId: 'staff-1' },
  };
  seedBookings(state, now);
  return state;
}
