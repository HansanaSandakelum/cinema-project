import type { SeatMap } from '@/features/showtimes';

/** The seats of this booking come back as sold. For this move they are free. */
export const withFreeSeats = (map: SeatMap, own: readonly string[]): SeatMap => ({
  ...map,
  rows: map.rows.map((row) => ({
    ...row,
    seats: row.seats.map((seat) => (own.includes(seat.id) ? { ...seat, status: 'free' } : seat)),
  })),
});

/** Pressing one more seat than there are people lets go of the seat that was picked first. */
export function pickSeat(chosen: readonly string[], id: string, count: number): string[] {
  if (chosen.includes(id)) return chosen.filter((seat) => seat !== id);
  return [...chosen, id].slice(-count);
}
