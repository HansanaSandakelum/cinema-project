import * as z from 'zod';
import { rupees, type Money } from '@/shared/lib/money';

/** What staff type for a price, "1,200" or "1200.50". It comes out as money. */
export const priceInput = z.string().transform((text, context) => {
  const value = Number(text.replace(/^\s*rs\.?/i, '').replace(/[,\s]/g, ''));
  if (text.trim() && Number.isFinite(value) && value > 0) return rupees(value);
  context.addIssue({ code: 'custom' });
  return z.NEVER;
});
export const priceText = (price: Money | undefined): string =>
  price ? String(price.amount / 100) : '';

/** A whole number. An empty field gives null. */
export const wholeNumberInput = (least: number) =>
  z.string().transform((text, context) => {
    const clean = text.replace(/[,\s]/g, '');
    if (!clean) return null;
    if (/^\d+$/.test(clean) && Number(clean) >= least) return Number(clean);
    context.addIssue({ code: 'custom' });
    return z.NEVER;
  });

/** "English, Sinhala" becomes two words. */
export const listInput = z.string().transform((text) =>
  text
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean),
);

/**
 * A text that may stay empty. The API has no way to remove a value that was saved before, so
 * emptying one is a mistake to correct.
 */
export const optionalText = (before?: string) =>
  before ? z.string().trim().min(1) : z.string().trim();

/** Only what is different, so that saving never overwrites what a colleague changed meanwhile. */
export function changesOnly<Values extends object>(before: object, after: Values): Partial<Values> {
  const old = before as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(after).filter(
      ([name, value]) => value !== undefined && JSON.stringify(value) !== JSON.stringify(old[name]),
    ),
  ) as Partial<Values>;
}
