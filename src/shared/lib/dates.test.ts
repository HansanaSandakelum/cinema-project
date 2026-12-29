import { expect, test } from 'vitest';
import {
  addDays,
  daysBetween,
  formatDayMonth,
  formatDuration,
  formatLongDate,
  formatTime,
  formatWeekday,
  fromCinemaTime,
  minutesOfDay,
  toCinemaDate,
} from './dates';

test('a time in Colombo becomes the right UTC moment, and back', () => {
  const start = fromCinemaTime('2026-12-25', 19 * 60 + 15);
  expect(start).toBe('2026-12-25T13:45:00.000Z');
  expect(formatTime(start)).toBe('7:15\u00a0pm');
  expect(minutesOfDay(start)).toBe(19 * 60 + 15);
});

test('the cinema day is the Colombo day, not the UTC day', () => {
  expect(toCinemaDate('2026-12-25T18:29:59Z')).toBe('2026-12-25');
  expect(toCinemaDate('2026-12-25T18:30:00Z')).toBe('2026-12-26');
});

test('minutes past midnight run into the next day', () => {
  expect(toCinemaDate(fromCinemaTime('2026-12-31', 24 * 60 + 21))).toBe('2027-01-01');
});

test('day arithmetic crosses months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  expect(daysBetween('2026-12-25', '2027-01-01')).toBe(7);
});

test('names days the way the design writes them', () => {
  expect(formatLongDate('2026-12-25')).toBe('Friday 25 December');
  expect(formatDayMonth('2027-02-05')).toBe('5 February');
  expect(formatWeekday('2026-12-26')).toBe('Sat');
  expect(formatDuration(126)).toBe('2h 06m');
});
