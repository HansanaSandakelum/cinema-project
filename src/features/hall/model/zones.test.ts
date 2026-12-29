import { expect, test } from 'vitest';
import type { Seat, SeatMap } from '@/features/showtimes';
import { rupees } from '@/shared/lib/money';
import { hallZones } from './zones';

const row = (label: string, count: number, more: Partial<Seat> = {}) => ({
  label,
  seats: Array.from({ length: count }, (_, index) => ({
    id: `${label}${index + 1}`,
    number: index + 1,
    type: 'standard' as const,
    status: 'free' as const,
    accessible: false,
    gapBefore: false,
    ...more,
  })),
});
const hall = (rows: SeatMap['rows']): SeatMap => ({
  showtimeId: 'one',
  rows,
  seatTypes: [
    { type: 'standard', name: 'Standard', price: rupees(1200) },
    { type: 'premium', name: 'Premium', price: rupees(1800) },
  ],
});

test('zones follow the seat map, whatever its shape', () => {
  const map = hall([
    row('A', 3, { accessible: true }),
    row('B', 5),
    row('C', 6),
    row('D', 4, { type: 'premium' }),
  ]);
  expect(hallZones(map).map(({ id, places, price }) => [id, places, price.amount])).toEqual([
    ['front', ['A', 'B'], 120000],
    ['middle', ['C'], 120000],
    ['premium', ['D'], 180000],
    ['wheelchair', ['A1', 'A2', 'A3'], 120000],
  ]);
});

test('a hall without premium or wheelchair seats leaves those zones out', () => {
  expect(hallZones(hall([row('A', 2)])).map(({ id }) => id)).toEqual(['front']);
});
