import { expect, test } from 'vitest';
import type { FoodItem } from '@/features/food';
import type { SeatMap } from '@/features/showtimes';
import { rupees } from '@/shared/lib/money';
import { toCalendarFile } from './calendar';
import { createKeyKeeper } from './checkout';
import { hallParts, neighbour, placeInHall, rowLength } from './hallShape';
import { pickBestSeats } from './seatPicking';
import { draftQuote, lonelySeats, lostSeats, seatBeside, withOwnSeats } from './seatRules';
import { useBookingStore } from './store';

/**
 * One text for each row, front row first: "." free, "x" sold, "h" held, "w" wheelchair, "|" aisle.
 * Rows whose name is in `premium` are premium.
 */
function hall(rows: Record<string, string>, premium = ''): SeatMap {
  return {
    showtimeId: 'one',
    rows: Object.entries(rows).map(([label, plan]) => {
      let number = 0;
      let gapBefore = false;
      const seats = [...plan].flatMap((sign) => {
        if (sign === '|') {
          gapBefore = true;
          return [];
        }
        number += 1;
        const seat = {
          id: `${label}${number}`,
          number,
          type: premium.includes(label) ? ('premium' as const) : ('standard' as const),
          status:
            sign === 'x' ? ('sold' as const) : sign === 'h' ? ('held' as const) : ('free' as const),
          accessible: sign === 'w',
          gapBefore,
        };
        gapBefore = false;
        return [seat];
      });
      return { label, seats };
    }),
    seatTypes: [
      { type: 'standard', name: 'Standard', price: rupees(1200) },
      { type: 'premium', name: 'Premium', price: rupees(1800) },
    ],
  };
}
const pick = (map: SeatMap, count: number) => pickBestSeats(map, count)?.seatIds;
const empty = '....|......|....';
const sold = 'xxxx|xxxxxx|xxxx';

test('best seats: the middle of the row two thirds of the way back', () => {
  const map = hall(
    { A: empty, B: empty, C: empty, D: empty, E: empty, F: empty, G: empty, H: empty },
    'GH',
  );
  expect(pick(map, 2)).toEqual(['F7', 'F8']);
  expect(pick(map, 6)).toEqual(['F5', 'F6', 'F7', 'F8', 'F9', 'F10']);
});

test('best seats: rows go forward first, and premium comes last', () => {
  const rows = { A: empty, B: sold, C: empty, D: sold, E: sold, F: sold, G: empty, H: empty };
  expect(pick(hall(rows, 'GH'), 2)).toEqual(['C7', 'C8']);
  expect(pickBestSeats(hall({ ...rows, A: sold, C: sold }, 'GH'), 2)).toEqual({
    seatIds: ['G7', 'G8'],
    isPremium: true,
  });
});

test('best seats: an aisle splits a group only when nothing else fits', () => {
  // Seven never fit between the aisles, so they cross one, in the best standard row.
  expect(pick(hall({ A: empty, B: empty, C: empty }), 7)).toHaveLength(7);
  // Three together in premium win against three across an aisle in standard.
  expect(pickBestSeats(hall({ A: 'x..|..xx', B: '....|...' }, 'B'), 3)?.isPremium).toBe(true);
  expect(pick(hall({ A: 'xx..|.x' }), 3)).toEqual(['A3', 'A4', 'A5']);
});

test('best seats: never a wheelchair space, a held seat or a hole', () => {
  expect(pick(hall({ A: 'w.h.x' }), 2)).toBeUndefined();
  expect(pick(hall({ A: 'w.h.x' }), 1)).toEqual(['A2']);
  expect(pick(hall({ A: 'ww' }), 1)).toBeUndefined();
  expect(pick(hall({}), 2)).toBeUndefined();
  expect(pick(hall({ A: '..' }), 3)).toBeUndefined();
});

test('a single seat left between chosen and taken seats is found', () => {
  expect(lonelySeats(hall({ A: '....x' }), ['A2', 'A3'])).toEqual(['A4']);
  expect(lonelySeats(hall({ A: '.....' }), ['A1', 'A3'])).toEqual(['A2']);
  expect(lonelySeats(hall({ A: '.....x' }), ['A2', 'A3'])).toEqual([]);
  // An aisle ends the row, and single seats that were there before are not this person's doing.
  expect(lonelySeats(hall({ A: '...|x', B: 'x.x' }), ['A1', 'A2'])).toEqual([]);
});

test('own held seats stay free, and seats that others took are lost', () => {
  const map = withOwnSeats(hall({ A: 'hh.x' }), ['A1']);
  expect(lostSeats(map, ['A1', 'A2', 'A3', 'A4', 'Z9'])).toEqual(['A2', 'A4', 'Z9']);
});

test('best seats: nine and ten people sit in one row, across an aisle', () => {
  const map = hall({ A: empty, B: empty, C: empty });
  for (const count of [9, 10]) {
    const seats = pick(map, count)!;
    expect(seats).toHaveLength(count);
    expect(new Set(seats.map((id) => id[0])).size).toBe(1);
  }
});

test('the order before a hold reads like the one of the server', () => {
  const popcorn = { id: 'popcorn', name: 'Popcorn', price: rupees(850) } as FoodItem;
  const map = hall({ A: '..', B: '..' }, 'B');
  expect(draftQuote(map, ['A1', 'A2', 'B2'], { popcorn: 2 }, [popcorn])).toEqual({
    lines: [
      { label: 'Standard, A1, A2', amount: rupees(2400) },
      { label: 'Premium, B2', amount: rupees(1800) },
      { label: '2 × Popcorn', amount: rupees(1700) },
    ],
    pointsUsed: 0,
    total: rupees(5900),
    pointsEarned: 0,
  });
  expect(draftQuote(map, [], {}, []).total).toEqual(rupees(0));
});

test('one more ticket takes the free seat beside the others, and never crosses an aisle', () => {
  expect(seatBeside(hall({ A: '.....' }), ['A2', 'A3'])).toBe('A4');
  expect(seatBeside(hall({ A: '...x.' }), ['A2', 'A3'])).toBe('A1');
  expect(seatBeside(hall({ A: 'x.|.' }), ['A2'])).toBeUndefined();
  expect(seatBeside(hall({ A: 'w.x' }), ['A2'])).toBeUndefined();
  expect(seatBeside(hall({ A: '...' }), [])).toBeUndefined();
});

test('another time keeps the food and the number of tickets, but not the seats', () => {
  const { change, moveDraft } = useBookingStore.getState();
  useBookingStore.setState({ drafts: {} });
  change('old', { seatIds: ['F7', 'F8'], holdId: 'h1', food: { popcorn: 2 }, pickup: 'interval' });
  moveDraft('old', 'new');
  expect(useBookingStore.getState().drafts).toEqual({
    new: {
      seatIds: [],
      holdId: null,
      food: { popcorn: 2 },
      pickup: 'interval',
      tickets: 2,
      reference: null,
    },
  });
  // Pressing Back and choosing again must not empty the new booking.
  moveDraft('old', 'new');
  expect(useBookingStore.getState().drafts.new?.tickets).toBe(2);
});

test('the hall is cut at its aisles, whatever its shape', () => {
  const parts = hallParts(hall({ A: '..|...|..', B: '..|...' }));
  expect(parts.map(({ name }) => name)).toEqual(['left', 'centre', 'right']);
  expect(parts[2]!.rows.map(({ label }) => label)).toEqual(['A']);
  expect(hallParts(hall({ A: '.....' }))).toHaveLength(1);
  expect(rowLength(hall({ A: '..', B: '.' }))).toBeCloseTo(2.29);
});

test('arrow keys move along the row and to the nearest seat of another row', () => {
  const { rows } = hall({ A: '...', B: '.....' });
  expect(neighbour(rows, 'B1', 'right')).toBe('B2');
  expect(neighbour(rows, 'B1', 'left')).toBeUndefined();
  expect(neighbour(rows, 'B3', 'up')).toBe('A2');
  expect(neighbour(rows, 'A3', 'down')).toBe('B5');
  expect(neighbour(rows, 'A1', 'up')).toBeUndefined();
  expect(placeInHall(hall({ A: '...', B: '.....' }), 'B5')).toEqual({ side: 1, depth: 1 });
});

test('the payment key changes only when the booking changes or was refused', () => {
  let count = 0;
  const keeper = createKeyKeeper(() => `key-${++count}`);
  expect(keeper.keyFor({ a: 1 })).toBe('key-1');
  expect(keeper.keyFor({ a: 1 })).toBe('key-1');
  expect(keeper.keyFor({ a: 2 })).toBe('key-2');
  keeper.forget();
  expect(keeper.keyFor({ a: 2 })).toBe('key-3');
});

test('the calendar file has UTC times, escaped text and short lines', () => {
  const file = toCalendarFile({
    id: 'YC4827',
    title: 'Avengers: Doomsday',
    description: 'Seats F7, F8\nYC4827',
    location: 'එදා රෑ, '.repeat(12),
    startsAt: '2026-12-25T13:45:00.000Z',
    endsAt: '2026-12-25T16:15:00.000Z',
    createdAt: '2026-12-24T10:00:00.000Z',
  });
  expect(file).toContain('DTSTART:20261225T134500Z\r\n');
  expect(file).toContain('DESCRIPTION:Seats F7\\, F8\\nYC4827\r\n');
  const longest = Math.max(
    ...file.split('\r\n').map((line) => new TextEncoder().encode(line).length),
  );
  expect(longest).toBeLessThanOrEqual(75);
  expect(file.replace(/\r\n /g, '')).toContain('එදා රෑ\\, එදා රෑ');
});
