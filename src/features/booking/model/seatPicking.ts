import type { Seat, SeatMap } from '@/features/showtimes';

export interface SeatPick {
  seatIds: string[];
  /** The only seats together were premium ones, so the person should be told. */
  isPremium: boolean;
}

/** Row numbers from two thirds of the way back towards the screen, then the rows behind. */
function rowOrder(count: number): number[] {
  const start = Math.min(count - 1, Math.round((count * 2) / 3));
  const rows = Array.from({ length: count }, (_, index) => index);
  return [...rows.slice(0, start + 1).reverse(), ...rows.slice(start + 1)];
}

const canOffer = (seat: Seat) => seat.status === 'free' && !seat.accessible;

/** Every group of `count` neighbours that can be offered, the one nearest the centre first. */
function groupsInRow(seats: Seat[], count: number, mayCrossAisle: boolean): Seat[][] {
  const middle = (seats.length - 1) / 2;
  const distance = (start: number) => Math.abs(start + (count - 1) / 2 - middle);
  return Array.from({ length: Math.max(0, seats.length - count + 1) }, (_, start) => start)
    .filter((start) => {
      const group = seats.slice(start, start + count);
      const isSplit = group.slice(1).some(({ gapBefore }) => gapBefore);
      return group.every(canOffer) && (mayCrossAisle || !isSplit);
    })
    .sort((a, b) => distance(a) - distance(b))
    .map((start) => seats.slice(start, start + count));
}

/**
 * The best free seats next to each other, or null when there are none. Seats that no aisle
 * splits always win. After that standard seats win, then the row, then the centre of the row.
 */
export function pickBestSeats({ rows }: SeatMap, count: number): SeatPick | null {
  if (count < 1) return null;
  for (const mayCrossAisle of [false, true]) {
    for (const isPremium of [false, true]) {
      for (const index of rowOrder(rows.length)) {
        const best = groupsInRow(rows[index]?.seats ?? [], count, mayCrossAisle).find(
          (group) => group.some(({ type }) => type === 'premium') === isPremium,
        );
        if (best) return { seatIds: best.map(({ id }) => id), isPremium };
      }
    }
  }
  return null;
}
