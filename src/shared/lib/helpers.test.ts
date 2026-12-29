import { expect, test } from 'vitest';
import { formatSeconds, secondsLeft, spokenSecond } from './countdown';
import { imageSrcSet } from './imageSources';
import { parseMobile } from './phone';

test.each([
  ['0771234567', '+94771234567'],
  ['077 123 4567', '+94771234567'],
  ['+94 77 123 4567', '+94771234567'],
  ['+94771234567', '+94771234567'],
  ['077123456', null],
  ['0112345678', null],
  ['+940771234567', null],
  ['', null],
])('reads the mobile number %j', (input, expected) => {
  expect(parseMobile(input)).toBe(expected);
});

test('the countdown stops at zero', () => {
  const now = Date.parse('2026-12-25T13:00:00Z');
  expect(secondsLeft('2026-12-25T13:01:05Z', now)).toBe(65);
  expect(secondsLeft('2026-12-25T12:59:00Z', now)).toBe(0);
  expect(formatSeconds(65)).toBe('1:05');
});

test('the countdown speaks at a few moments only', () => {
  expect(spokenSecond(300)).toBeUndefined();
  expect(spokenSecond(119)).toBe(120);
  expect(spokenSecond(61)).toBe(120);
  expect(spokenSecond(60)).toBe(60);
  expect(spokenSecond(9)).toBe(10);
  expect(spokenSecond(0)).toBe(0);
});

test('only TMDB pictures have several sizes', () => {
  expect(imageSrcSet('https://image.tmdb.org/t/p/w500/a.jpg', 'poster')).toBe(
    'https://image.tmdb.org/t/p/w342/a.jpg 342w, https://image.tmdb.org/t/p/w500/a.jpg 500w, https://image.tmdb.org/t/p/w780/a.jpg 780w',
  );
  expect(imageSrcSet('/assets/king.jpg', 'poster')).toBeUndefined();
});
