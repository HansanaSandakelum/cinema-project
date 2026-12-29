import type { QuoteInput } from '../model/schemas';

export const bookingKeys = {
  all: ['booking'] as const,
  hold: (id: string) => [...bookingKeys.all, 'hold', id] as const,
  quote: (input: QuoteInput) => [...bookingKeys.all, 'quote', input.holdId, input] as const,
  details: () => [...bookingKeys.all, 'detail'] as const,
  detail: (reference: string) => [...bookingKeys.details(), reference] as const,
};
