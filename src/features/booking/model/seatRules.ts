import type { FoodItem } from '@/features/food';
import type { Seat, SeatMap } from '@/features/showtimes';
import { addMoney, type Money } from '@/shared/lib/money';
import type { Quote } from './schemas';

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

/**
 * The order before there is a hold, for display only. Afterwards the server's quote is the only
 * price. The lines read like the ones of the server.
 */
export function draftQuote(
  map: SeatMap,
  chosen: readonly string[],
  food: Readonly<Record<string, number>>,
  menu: readonly FoodItem[],
): Quote {
  const seats = allSeats(map).filter(({ id }) => chosen.includes(id));
  const seatLines = map.seatTypes.flatMap(({ type, name, price }) => {
    const group = seats.filter((seat) => seat.type === type);
    if (group.length === 0) return [];
    const amount = { ...price, amount: price.amount * group.length };
    return [{ label: `${name}, ${group.map(({ id }) => id).join(', ')}`, amount }];
  });
  const foodLines = menu.flatMap(({ id, name, price }) => {
    const quantity = food[id] ?? 0;
    if (quantity === 0) return [];
    const amount = { ...price, amount: price.amount * quantity };
    return [{ label: `${quantity} × ${name}`, amount }];
  });
  const lines = [...seatLines, ...foodLines];
  const total = addMoney(...lines.map(({ amount }) => amount));
  return { lines, pointsUsed: 0, total, pointsEarned: 0 };
}

/** The free seat right beside the chosen ones, for one more person. */
export function seatBeside({ rows }: SeatMap, chosen: readonly string[]): string | undefined {
  for (const { seats } of rows) {
    const places = seats.flatMap(({ id }, index) => (chosen.includes(id) ? [index] : []));
    const first = places[0];
    const last = places.at(-1);
    if (first === undefined || last === undefined) continue;
    const right = seats[last + 1]?.gapBefore ? undefined : seats[last + 1];
    const left = seats[first]?.gapBefore ? undefined : seats[first - 1];
    const beside = [right, left].find((seat) => seat?.status === 'free' && !seat.accessible);
    if (beside) return beside.id;
  }
  return undefined;
}
