import { expect, test } from 'vitest';
import { cameFrom, pathAfterClose, pathAfterSignIn, signInFrom } from './returnPath';

test('the way back is an address inside this site', () => {
  expect(cameFrom(signInFrom('/book/st-1/payment').state)).toBe('/book/st-1/payment');
  for (const from of ['https://evil.example', '//evil.example', '/\\evil.example', '/sign-in', 4])
    expect(cameFrom({ from })).toBeUndefined();
  expect(cameFrom(null)).toBeUndefined();
});

test('new members add their name first, unless a booking is waiting', () => {
  expect(pathAfterSignIn(undefined, true)).toBe('/account/tickets');
  expect(pathAfterSignIn('/account/points', true)).toBe('/account/points');
  expect(pathAfterSignIn('/account/tickets', false)).toBe('/account/details');
  expect(pathAfterSignIn('/book/st-1/payment', false)).toBe('/book/st-1/payment');
});

test('closing never leads to a page that asks to sign in again', () => {
  expect(pathAfterClose('/account/points')).toBe('/');
  expect(pathAfterClose('/book/st-1/payment')).toBe('/book/st-1/payment');
  expect(pathAfterClose(undefined)).toBe('/');
});
