import { expect, test } from 'vitest';
import type { SeatMap } from '@/features/showtimes';
import { fromCinemaTime, toCinemaDate } from '@/shared/lib/dates';
import { rupees } from '@/shared/lib/money';
import { pickSeat, withFreeSeats } from './bookings/model/movingSeats';
import { readTicketCode } from './bookings/model/ticketCode';
import { sortRows } from './common/AdminTable';
import { changesOnly, listInput, priceInput, wholeNumberInput } from './common/inputs';
import { foodState } from './food/model/foodForm';
import { pointsFormSchema, signedChange } from './members/model/pointsForm';
import { offerFormSchema, toOfferInput } from './offers/model/offerForm';
import type { AdminOffer } from './offers/model/schemas';
import { clockOf, startOf } from './schedule/model/showingForm';
import { axisFor, hourMarks, minutesInto, place } from './schedule/model/timeline';

test('schedule positions: one axis from 9 am to midnight, or wider when a showing needs it', () => {
  const day = '2026-12-29';
  expect(minutesInto(day, fromCinemaTime(day, 9 * 60 + 30))).toBe(570);
  // A show that ends at 12:21 am belongs to the row of the evening before.
  expect(minutesInto(day, fromCinemaTime('2026-12-30', 21))).toBe(1461);

  expect(axisFor([])).toEqual({ from: 540, to: 1440 });
  expect(axisFor([{ start: 500, free: 1481 }])).toEqual({ from: 480, to: 1481 });

  const axis = { from: 540, to: 1440 };
  expect(place(axis, 540, 990)).toEqual({ left: '0%', width: '50%' });
  expect(place(axis, 1215, 1440)).toEqual({ left: '75%', width: '25%' });
  expect(hourMarks(axis).map((minutes) => minutes / 60)).toEqual([10, 12, 14, 16, 18, 20, 22]);
});

test('a day and a clock time make a moment in Colombo, and back', () => {
  const start = startOf('2026-12-29', '19:15');
  expect(start).toBe('2026-12-29T13:45:00.000Z');
  expect(clockOf(start!)).toBe('19:15');
  expect(startOf('2026-12-29', '')).toBeUndefined();
  expect(startOf('', '19:15')).toBeUndefined();
  expect(startOf('2026-12-29', '25:00')).toBeUndefined();
});

test('a ticket code is found in typed text and in the text of a QR code', () => {
  expect(readTicketCode(' yc 4827 ')).toBe('YC4827');
  expect(readTicketCode('YC-4827')).toBe('YC4827');
  expect(readTicketCode('TEST:YC4827:a1b2c3d4')).toBe('YC4827');
  expect(readTicketCode('https://example.com/4827')).toBeUndefined();
  expect(readTicketCode('')).toBeUndefined();
});

test('moving seats: own seats are free, and one more press lets go of the oldest', () => {
  const seat = { number: 1, type: 'standard', accessible: false, gapBefore: false } as const;
  const map: SeatMap = {
    showtimeId: 'st',
    seatTypes: [],
    rows: [
      {
        label: 'A',
        seats: [
          { ...seat, id: 'A1', status: 'sold' },
          { ...seat, id: 'A2', status: 'sold' },
        ],
      },
    ],
  };
  expect(withFreeSeats(map, ['A1']).rows[0]?.seats.map(({ status }) => status)).toEqual([
    'free',
    'sold',
  ]);
  expect(pickSeat(['A1', 'A2'], 'B1', 2)).toEqual(['A2', 'B1']);
  expect(pickSeat(['A1', 'A2'], 'A1', 2)).toEqual(['A2']);
});

test('what staff type becomes money, numbers and lists', () => {
  expect(priceInput.parse('1,200')).toEqual(rupees(1200));
  expect(priceInput.parse('Rs 950.50')).toEqual(rupees(950.5));
  for (const wrong of ['', '0', '-5', 'free']) {
    expect(priceInput.safeParse(wrong).success).toBe(false);
  }
  const stock = wholeNumberInput(0);
  expect(stock.parse('')).toBeNull();
  expect(stock.parse('0')).toBe(0);
  expect(stock.safeParse('1.5').success).toBe(false);
  expect(listInput.parse('Drama, , Comedy ')).toEqual(['Drama', 'Comedy']);
});

test('only what changed is sent', () => {
  const before = { name: 'Tea', price: rupees(300), stock: null, director: 'A' };
  expect(changesOnly(before, { ...before, price: rupees(350), director: undefined })).toEqual({
    price: rupees(350),
  });
  expect(changesOnly({ ...before, stock: 5 }, before)).toEqual({ stock: null });
});

test('sorting keeps "no limit" last and text in alphabetical order', () => {
  const rows = [{ n: Infinity }, { n: 3 }, { n: Infinity }, { n: 0 }];
  expect(sortRows(rows, ({ n }) => n).map(({ n }) => n)).toEqual([0, 3, Infinity, Infinity]);
  expect(sortRows(['b', 'C', 'a'], (text) => text, 'descending')).toEqual(['C', 'b', 'a']);
});

test('the state of a food item', () => {
  const item = {
    id: 'x',
    name: 'X',
    description: '',
    price: rupees(1),
    category: 'snack',
    soldAt: 'both',
  } as const;
  expect(foodState({ ...item, available: true, stock: null })).toBe('on_sale');
  expect(foodState({ ...item, available: true, stock: 19 })).toBe('low');
  expect(foodState({ ...item, available: false, stock: 0 })).toBe('sold_out');
  expect(foodState({ ...item, available: false, stock: 50 })).toBe('off');
});

test('points: never below zero, and taking away is a negative change', () => {
  const schema = pointsFormSchema(100);
  const input = { direction: 'take', change: '100', reason: 'Mistake' } as const;
  expect(signedChange(schema.parse(input))).toBe(-100);
  expect(schema.safeParse({ ...input, change: '101' }).success).toBe(false);
  expect(schema.safeParse({ ...input, change: '' }).success).toBe(false);
  expect(schema.safeParse({ ...input, reason: '  ' }).success).toBe(false);
  expect(signedChange(schema.parse({ ...input, direction: 'add', change: '500' }))).toBe(500);
});

test('an offer runs through its last day, and one that was ended today stays ended', () => {
  const values = {
    title: 'New',
    valueLabel: 'Popcorn',
    description: '',
    howItApplies: 'Ask',
    startsAt: '2027-01-02',
    endsAt: '2027-01-03',
    membersOnly: false,
  };
  const input = toOfferInput(offerFormSchema().parse(values));
  expect(input.startsAt).toBe(fromCinemaTime('2027-01-02', 0));
  expect(toCinemaDate(input.endsAt!)).toBe('2027-01-03');
  expect(offerFormSchema().safeParse({ ...values, endsAt: '2027-01-01' }).success).toBe(false);

  const endsAt = fromCinemaTime('2027-01-03', 600);
  const ended = { id: 'x', timesUsed: 0, state: 'ended', ...values, endsAt } as AdminOffer;
  expect(toOfferInput(offerFormSchema(ended).parse(values), ended).endsAt).toBe(endsAt);
  // The API cannot take a date away, so emptying a saved one is refused.
  expect(offerFormSchema(ended).safeParse({ ...values, endsAt: '' }).success).toBe(false);
});
