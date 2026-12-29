import type { Availability, SeatMap, Showtime } from '@/features/showtimes';
import type { MockShowtime, MockState } from '../db/types';
import { layout, rowLabels } from '../fixtures/hall';

const isLive = (expiresAt: string) => new Date(expiresAt).getTime() > Date.now();

export function soldSeats(state: MockState, showtime: MockShowtime): Set<string> {
  const booked = state.bookings
    .filter((booking) => booking.showtimeId === showtime.id && booking.status === 'paid')
    .flatMap((booking) => booking.seats.map((seat) => seat.id));
  return new Set([...showtime.crowd, ...booked]);
}

const heldSeats = (state: MockState, showtimeId: string): Set<string> =>
  new Set(
    state.holds
      .filter((hold) => hold.showtimeId === showtimeId && isLive(hold.expiresAt))
      .flatMap((hold) => hold.seatIds),
  );

/** Sold or held: nobody else can pick these. */
export const busySeats = (state: MockState, showtime: MockShowtime): Set<string> =>
  new Set([...soldSeats(state, showtime), ...heldSeats(state, showtime.id)]);

function availabilityOf(free: number): Availability {
  const share = free / layout.length;
  if (free === 0) return 'sold_out';
  if (share <= 0.12) return 'last_few';
  return share <= 0.45 ? 'filling' : 'available';
}

export function toShowtime(state: MockState, showtime: MockShowtime): Showtime {
  const { id, movieId, hallId, startsAt, endsAt, format, prices } = showtime;
  const busy = busySeats(state, showtime);
  return {
    id,
    movieId,
    hallId,
    startsAt,
    endsAt,
    format,
    availability: availabilityOf(layout.length - busy.size),
    priceFrom: prices.standard.amount <= prices.premium.amount ? prices.standard : prices.premium,
  };
}

export function toSeatMap(state: MockState, showtime: MockShowtime): SeatMap {
  const sold = soldSeats(state, showtime);
  const held = heldSeats(state, showtime.id);
  const statusOf = (id: string) => (sold.has(id) ? 'sold' : held.has(id) ? 'held' : 'free');
  return {
    showtimeId: showtime.id,
    rows: rowLabels.map((label) => ({
      label,
      seats: layout
        .filter((seat) => seat.row === label)
        .map(({ id, number, type, accessible, gapBefore }) => ({
          id,
          number,
          type,
          status: statusOf(id),
          accessible,
          gapBefore,
        })),
    })),
    seatTypes: [
      { type: 'standard', name: 'Standard', price: showtime.prices.standard },
      { type: 'premium', name: 'Premium', price: showtime.prices.premium },
    ],
  };
}
