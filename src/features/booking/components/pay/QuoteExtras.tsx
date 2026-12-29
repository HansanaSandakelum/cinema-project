import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { signInFrom } from '@/features/auth';
import { ApiError } from '@/shared/api/errors';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { useTryQuote } from '../../api/bookingQueries';
import { useCheckout } from '../../model/checkout';
import type { QuoteInput } from '../../model/schemas';

/** The server's own words for the field when it sent some, otherwise ours. */
function useFieldError(name: string) {
  const errorText = useErrorText();
  return (error: unknown): string | undefined => {
    if (!error) return undefined;
    const own = error instanceof ApiError ? error.fieldErrors[name] : undefined;
    return own ?? errorText(error).message;
  };
}

/** Enter in one of these fields applies it. It must not send the whole payment form. */
const onEnter = (action: () => void) => (event: KeyboardEvent) => {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  action();
};

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex items-start gap-3">{children}</div>
);

export function PromoField({ input }: { input: QuoteInput }) {
  const { t } = useTranslation('booking');
  const applied = useCheckout((checkout) => checkout.promoCode);
  const [code, setCode] = useState('');
  const [wasUsed, setWasUsed] = useState(false);
  const attempt = useTryQuote();
  const fieldError = useFieldError('promoCode');

  const apply = () => {
    const promoCode = code.trim();
    if (!promoCode || attempt.isPending) return;
    attempt.mutate(
      { ...input, promoCode },
      {
        onSuccess: () => {
          setWasUsed(true);
          useCheckout.setState({ promoCode });
        },
      },
    );
  };

  if (applied) {
    return (
      <div className="flex min-h-13 flex-wrap items-center gap-x-5">
        <p role="status">{t('pay.promoOn', { code: applied.toUpperCase() })}</p>
        <button
          type="button"
          // The field that had the focus is gone, so the focus moves on to here.
          autoFocus={wasUsed}
          onClick={() => {
            setCode('');
            useCheckout.setState({ promoCode: '' });
          }}
          className="min-h-11 underline underline-offset-4 hover:text-action"
        >
          {t('pay.removePromo')}
        </button>
      </div>
    );
  }
  return (
    <Row>
      <Field
        className="flex-1"
        label={t('pay.promo')}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        autoFocus={wasUsed}
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          attempt.reset();
        }}
        onKeyDown={onEnter(apply)}
        error={fieldError(attempt.error)}
      />
      <Button look="second" className="mt-6" onClick={apply} loading={attempt.isPending}>
        {t('pay.apply')}
      </Button>
    </Row>
  );
}

/** Members only: how many points to spend on this booking. */
export function PointsField({ input, balance }: { input: QuoteInput; balance: number }) {
  const { t } = useTranslation('booking');
  const applied = useCheckout((checkout) => checkout.pointsToUse);
  const [text, setText] = useState(applied > 0 ? String(applied) : '');
  const [isWrong, setIsWrong] = useState(false);
  const attempt = useTryQuote();
  const fieldError = useFieldError('pointsToUse');

  const apply = () => {
    if (attempt.isPending) return;
    if (!/^\d*$/.test(text.trim())) return setIsWrong(true);
    const pointsToUse = Number(text.trim());
    attempt.mutate(
      { ...input, pointsToUse },
      { onSuccess: () => useCheckout.setState({ pointsToUse }) },
    );
  };

  return (
    <Row>
      <Field
        className="flex-1"
        label={t('pay.usePoints')}
        hint={t('pay.pointsHint', { count: balance })}
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setIsWrong(false);
          attempt.reset();
        }}
        onKeyDown={onEnter(apply)}
        error={isWrong ? t('pay.pointsNumber') : fieldError(attempt.error)}
      />
      <Button look="second" className="mt-6" onClick={apply} loading={attempt.isPending}>
        {t('pay.apply')}
      </Button>
    </Row>
  );
}

/** For guests. The seats stay held, and signing in leads back to this step. */
export function SignInHint({ showtimeId }: { showtimeId: string }) {
  const { t } = useTranslation('booking');
  return (
    <p>
      <Trans
        t={t}
        i18nKey="pay.signIn"
        components={{
          1: (
            <Link
              {...signInFrom(`/book/${showtimeId}/payment`)}
              className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-action"
            />
          ),
        }}
      />
    </p>
  );
}
