import { expect, test } from 'vitest';
import { addMoney, formatMoney, rupees } from './money';

const plain = (text: string) => text.replace(/\u00a0/g, ' ');

test('shows rupees without empty cents', () => {
  expect(plain(formatMoney({ amount: 120000, currency: 'LKR' }))).toBe('Rs 1,200');
  expect(plain(formatMoney(rupees(1200.5)))).toBe('Rs 1,200.50');
  expect(plain(formatMoney(rupees(0)))).toBe('Rs 0');
  expect(plain(formatMoney(rupees(-200)))).toBe('−Rs 200');
  expect(plain(formatMoney(rupees(1234567)))).toBe('Rs 1,234,567');
});

test('adds money in whole cents', () => {
  expect(addMoney(rupees(0.1), rupees(0.2))).toEqual(rupees(0.3));
  expect(addMoney()).toEqual(rupees(0));
});
