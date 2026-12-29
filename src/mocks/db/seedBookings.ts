import { addDays, fromCinemaTime } from '@/shared/lib/dates';
import { addMoney, rupees } from '@/shared/lib/money';
import { layout } from '../fixtures/hall';
import type { MockBooking, MockShowtime, MockState } from './types';

const HOUR = 3_600_000;

interface Sample {
  person: number;
  showtime: MockShowtime | undefined;
  seatIds: string[];
  food?: [id: string, quantity: number][];
  checkedIn?: boolean;
  refundAsked?: boolean;
}

/** The bookings in the staff design, placed on the showings of today. */
export function seedBookings(state: MockState, now: Date) {
  const today = state.showtimes.filter((showtime) => showtime.id.includes(state.day));
  const evening = today.find((showtime) => showtime.id >= `st-${state.day}-1900`);
  const visits = addPastVisits(state);

  const samples: Sample[] = [
    { person: 0, showtime: visits[0], seatIds: ['D6', 'D7'], checkedIn: true },
    { person: 0, showtime: visits[1], seatIds: ['E6', 'E7', 'E8'], checkedIn: true },
    { person: 5, showtime: today[1], seatIds: ['B1', 'B2'] },
    { person: 2, showtime: today[1], seatIds: ['D2'], refundAsked: true },
    { person: 4, showtime: today[0], seatIds: ['C6', 'C7', 'C8'] },
    { person: 3, showtime: today.at(-1), seatIds: ['E1', 'E2', 'E3', 'E4'] },
    { person: 1, showtime: evening, seatIds: ['G3', 'G4'] },
    {
      person: 0,
      showtime: evening,
      seatIds: ['F7', 'F8'],
      food: [
        ['salted-popcorn', 1],
        ['soft-drink', 2],
      ],
    },
  ];

  state.counter -= samples.length - 1;
  for (const sample of samples) addSample(state, sample, now);
  addPointsHistory(state);
}

/** Two visits from earlier weeks, for the account page. */
function addPastVisits(state: MockState): MockShowtime[] {
  const showing = state.movies.filter((movie) => movie.status === 'showing');
  return [30, 15].flatMap((daysAgo, index) => {
    const movie = showing.at(-1 - index);
    if (!movie?.durationMin) return [];
    const date = addDays(state.day, -daysAgo);
    const start = 19 * 60 + 15;
    const showtime: MockShowtime = {
      id: `st-${date}-1915`,
      movieId: movie.id,
      hallId: state.showtimes[0]?.hallId ?? 'hall-1',
      startsAt: fromCinemaTime(date, start),
      endsAt: fromCinemaTime(date, start + movie.durationMin),
      format: '2D',
      prices: { standard: rupees(1200), premium: rupees(1800) },
      crowd: [],
    };
    state.showtimes.push(showtime);
    return [showtime];
  });
}

function addSample(state: MockState, sample: Sample, now: Date) {
  const { showtime } = sample;
  const member = state.members[sample.person];
  if (!showtime || !member) return;

  showtime.crowd = showtime.crowd.filter((id) => !sample.seatIds.includes(id));
  const seats = layout
    .filter((seat) => sample.seatIds.includes(seat.id))
    .map(({ id, type }) => ({ id, type, price: showtime.prices[type] }));
  const food = (sample.food ?? []).flatMap(([id, quantity]) => {
    const item = state.food.find((candidate) => candidate.id === id);
    return item ? [{ id, quantity, name: item.name, price: item.price }] : [];
  });
  const total = addMoney(
    ...seats.map((seat) => seat.price),
    ...food.map((item) => ({ ...item.price, amount: item.price.amount * item.quantity })),
  );
  const start = new Date(showtime.startsAt).getTime();
  const number = state.counter++;
  const booking: MockBooking = {
    reference: `YC${number}`,
    accessToken: `sample-${number}`,
    status: 'paid',
    showtimeId: showtime.id,
    memberId: member.id,
    contact: { name: member.name, mobile: member.mobile, email: member.email ?? '' },
    seats,
    food,
    ...(food.length > 0 && { pickup: 'before' }),
    total,
    pointsUsed: 0,
    pointsEarned: Math.floor(total.amount / 10_000) * 3,
    createdAt: new Date(Math.min(start, now.getTime()) - 8 * HOUR).toISOString(),
  };
  if (sample.checkedIn) booking.checkedInAt = new Date(start - HOUR / 4).toISOString();
  if (sample.refundAsked) {
    booking.refundRequestedAt = new Date(now.getTime() - 20 * HOUR).toISOString();
  }
  state.bookings.push(booking);
}

/** A history that ends exactly on the points each member has. */
function addPointsHistory(state: MockState) {
  for (const member of state.members) {
    const earned = state.bookings
      .filter((booking) => booking.memberId === member.id)
      .map((booking) => {
        const showtime = state.showtimes.find(({ id }) => id === booking.showtimeId);
        const movie = state.movies.find(({ id }) => id === showtime?.movieId);
        return {
          description: movie?.title ?? booking.reference,
          date: booking.createdAt.slice(0, 10),
          change: booking.pointsEarned,
        };
      });
    let balance = member.points - earned.reduce((sum, entry) => sum + entry.change, 0);
    const start = { description: 'Earlier visits', date: member.joinedAt, change: balance };
    state.points[member.id] = [
      { id: `${member.id}-0`, ...start, balance },
      ...earned.map((entry, index) => {
        balance += entry.change;
        return { id: `${member.id}-${index + 1}`, ...entry, balance };
      }),
    ].reverse();
  }
}
