import type { Seat, SeatMap } from '@/features/showtimes';
import type { Money } from '@/shared/lib/money';

export type ZoneId = 'front' | 'middle' | 'premium' | 'wheelchair';

export interface Zone {
  id: ZoneId;
  /** Row letters, or the seat names of the wheelchair spaces. */
  places: string[];
  seatIds: ReadonlySet<string>;
  price: Money;
}

/**
 * The parts of the hall, worked out from the seat map, so that it fits any hall. The standard
 * rows are split in two halves: front and middle. A part without seats is left out.
 */
export function hallZones({ rows, seatTypes }: SeatMap): Zone[] {
  const priceOf = (type: Seat['type']) => seatTypes.find((one) => one.type === type)?.price;
  const isPremium = (seats: Seat[]) => seats.every(({ type }) => type === 'premium');
  const standard = rows.filter(({ seats }) => !isPremium(seats));
  const half = Math.ceil(standard.length / 2);
  const spaces = rows.flatMap(({ seats }) => seats.filter(({ accessible }) => accessible));

  const ofRows = (id: ZoneId, part: SeatMap['rows']) => ({
    id,
    places: part.map(({ label }) => label),
    seats: part.flatMap(({ seats }) => seats),
  });
  return [
    ofRows('front', standard.slice(0, half)),
    ofRows('middle', standard.slice(half)),
    ofRows(
      'premium',
      rows.filter(({ seats }) => isPremium(seats)),
    ),
    { id: 'wheelchair' as const, places: spaces.map(({ id }) => id), seats: spaces },
  ].flatMap(({ id, places, seats }) => {
    const price = seats[0] && priceOf(seats[0].type);
    return price ? [{ id, places, seatIds: new Set(seats.map((seat) => seat.id)), price }] : [];
  });
}
