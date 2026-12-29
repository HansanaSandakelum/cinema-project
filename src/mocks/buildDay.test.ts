import { describe, expect, test } from 'vitest';
import { addDays, minutesOfDay, toCinemaDate } from '@/shared/lib/dates';
import { buildDay } from './buildDay';

const movies = (...lengths: number[]) =>
  lengths.map((durationMin, index) => ({ id: `m${index}`, durationMin }));
const supplied = movies(150, 197, 126, 140, 110);
const eight = movies(150, 197, 126, 140, 110, 95, 169, 118);
const start = '2026-12-28';
const days = Array.from({ length: 30 }, (_, index) => addDays(start, index));
const MINUTE = 60_000;

describe.each([
  ['the five supplied movies', supplied],
  ['eight movies', eight],
  ['one movie', movies(150)],
  ['one very long movie', movies(240)],
  ['short movies', movies(45, 60, 75)],
])('%s', (_, list) => {
  test('keeps to the opening hours and never overlaps, cleaning included', () => {
    for (const date of days) {
      const plan = buildDay(list, date);
      const starts = plan.map((showing) => minutesOfDay(showing.startsAt));
      expect(starts[0]).toBe(9 * 60 + 30);
      expect(Math.max(...starts)).toBeLessThanOrEqual(22 * 60 + 15);
      expect(starts.every((minutes) => minutes % 5 === 0)).toBe(true);
      expect(plan.every((showing) => toCinemaDate(showing.startsAt) === date)).toBe(true);
      plan.slice(1).forEach((showing, index) => {
        const before = Date.parse(plan[index]!.endsAt);
        expect(Date.parse(showing.startsAt) - before).toBeGreaterThanOrEqual(20 * MINUTE);
      });
    }
  });

  test('always has a showing between 7:00 and 7:45 pm', () => {
    for (const date of days) {
      const evening = buildDay(list, date).filter(({ startsAt }) => {
        const minutes = minutesOfDay(startsAt);
        return minutes >= 19 * 60 && minutes <= 19 * 60 + 45;
      });
      expect(evening).toHaveLength(1);
    }
  });

  test('gives every movie an evening showing in any seven days', () => {
    for (const first of days) {
      const shown = new Set(
        Array.from({ length: 7 }, (_, index) => buildDay(list, addDays(first, index)))
          .flat()
          .filter(({ startsAt }) => minutesOfDay(startsAt) >= 18 * 60)
          .map(({ movieId }) => movieId),
      );
      expect(shown.size).toBe(list.length);
    }
  });
});

test('uses the real length and changes the order from day to day', () => {
  const [first] = buildDay(supplied, start);
  const movie = supplied.find(({ id }) => id === first!.movieId)!;
  expect(Date.parse(first!.endsAt) - Date.parse(first!.startsAt)).toBe(movie.durationMin * MINUTE);
  const order = (date: string) => buildDay(supplied, date).map(({ movieId }) => movieId);
  expect(order(start)).not.toEqual(order(addDays(start, 1)));
});

test('leaves out movies without a length', () => {
  expect(buildDay([{ id: 'soon' }], start)).toEqual([]);
});
