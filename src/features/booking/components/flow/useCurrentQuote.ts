import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api/errors';
import { formatMoney } from '@/shared/lib/money';
import { useMessages } from '@/shared/ui/messages';
import { useQuote } from '../../api/bookingQueries';
import { useCheckout } from '../../model/checkout';
import type { QuoteInput } from '../../model/schemas';
import { foodChoices } from '../../model/store';
import type { BookingFlow } from './bookingFlow';

/** The server's total for everything chosen so far. A change of the total is read out. */
export function useCurrentQuote({ hold, draft, recheckHold }: BookingFlow) {
  const { t } = useTranslation('booking');
  const { announce } = useMessages();
  const promoCode = useCheckout((checkout) => checkout.promoCode);
  const pointsToUse = useCheckout((checkout) => checkout.pointsToUse);
  const input: QuoteInput | null = hold
    ? {
        holdId: hold.id,
        food: foodChoices(draft),
        ...(promoCode && { promoCode }),
        ...(pointsToUse > 0 && { pointsToUse }),
      }
    : null;
  const quote = useQuote(input);
  const { data, error, isPlaceholderData } = quote;

  const isHoldGone = error instanceof ApiError && error.code === 'HOLD_EXPIRED';
  useEffect(() => {
    if (isHoldGone) recheckHold();
    // Only when the server says so for the first time, not each time the page renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHoldGone]);

  const total = data && !isPlaceholderData ? formatMoney(data.total) : undefined;
  const lastTotal = useRef(total);
  useEffect(() => {
    if (!total) return;
    if (lastTotal.current && lastTotal.current !== total) announce(t('bar.newTotal', { total }));
    lastTotal.current = total;
  }, [total, announce, t]);

  return {
    input,
    quote: data,
    error,
    /** False while the numbers belong to an earlier choice. */
    isCurrent: data !== undefined && !isPlaceholderData && !error,
    retry: () => void quote.refetch(),
    isFetching: quote.isFetching,
  };
}

/** The server's message for each kind of food that it refused, by food ID. */
export function refusedFood(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  return Object.fromEntries(
    Object.entries(error.fieldErrors).flatMap(([field, message]) =>
      field.startsWith('food.') ? [[field.slice('food.'.length), message]] : [],
    ),
  );
}
