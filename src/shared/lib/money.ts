import * as z from 'zod';

/** A whole number of cents with its currency. Rs 1,200 is { amount: 120000, currency: "LKR" }. */
export const moneySchema = z.object({ amount: z.int(), currency: z.literal('LKR') });
export type Money = z.infer<typeof moneySchema>;

export const rupees = (value: number): Money => ({
  amount: Math.round(value * 100),
  currency: 'LKR',
});

export const addMoney = (...values: Money[]): Money => ({
  amount: values.reduce((sum, value) => sum + value.amount, 0),
  currency: 'LKR',
});

/** "Rs 1,200", or "Rs 1,200.50" when there are cents. The space does not break. */
export function formatMoney({ amount }: Money): string {
  const text = new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount) / 100);
  return `${amount < 0 ? '−' : ''}Rs\u00a0${text}`;
}
