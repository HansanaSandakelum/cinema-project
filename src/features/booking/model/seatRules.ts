import type { Seat, SeatMap } from '@/features/showtimes';
import { addMoney, type Money } from '@/shared/lib/money';

/** Seats that this person already holds come back as "held". For them, those seats are free. */
export const withOwnSeats = (map: SeatMap, own: readonly string[]): SeatMap => ({
  ...map,
  rows: map.rows.map((row) => ({
    ...row,
    seats: row.seats.map((seat) =>
      seat.status === 'held' && own.includes(seat.id) ? { ...seat, status: 'free' } : seat,
    ),
  })),
});

export const allSeats = ({ rows }: SeatMap): Seat[] => rows.flatMap(({ seats }) => seats);

/** Seat names in the order of the hall, front row first. */
export const inHallOrder = (map: SeatMap, ids: readonly string[]): string[] =>
  allSeats(map).flatMap(({ id }) => (ids.includes(id) ? [id] : []));

/** Chosen seats that somebody else has now, or that are no longer in the hall. */
export function lostSeats(map: SeatMap, chosen: readonly string[]): string[] {
  const free = new Set(allSeats(map).flatMap(({ id, status }) => (status === 'free' ? [id] : [])));
  return chosen.filter((id) => !free.has(id));
}

/** Free seats left alone between a chosen seat and another chosen or taken one. */
export function lonelySeats({ rows }: SeatMap, chosen: readonly string[]): string[] {
  return rows.flatMap(({ seats }) =>
    seats.flatMap((seat, index) => {
      const left = seat.gapBefore ? undefined : seats[index - 1];
      const next = seats[index + 1];
      const right = next?.gapBefore ? undefined : next;
      if (!left || !right || seat.status !== 'free' || chosen.includes(seat.id)) return [];
      const isChosen = [left, right].some(({ id }) => chosen.includes(id));
      const isShut = [left, right].every(
        ({ id, status }) => status !== 'free' || chosen.includes(id),
      );
      return isChosen && isShut ? [seat.id] : [];
    }),
  );
}

export const priceOf = ({ seatTypes }: SeatMap, seat: Seat): Money =>
  seatTypes.find(({ type }) => type === seat.type)?.price ?? { amount: 0, currency: 'LKR' };

/** For display before there is a hold. Afterwards the server's quote is the only total. */
export const seatsTotal = (map: SeatMap, chosen: readonly string[]): Money =>
  addMoney(
    ...allSeats(map)
      .filter(({ id }) => chosen.includes(id))
      .map((seat) => priceOf(map, seat)),
  );
