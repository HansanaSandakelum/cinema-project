import '../text';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';
import { ApiError } from '@/shared/api/errors';
import { formatTime } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { useBooking, useHold } from '../api/bookingQueries';
import { StopScreen } from '../components/flow/StopScreen';
import { useBookingStore, useDraft } from '../model/store';

const CHECK_FOR = 60_000;
const CHECK_EVERY = 2000;

/**
 * Where the payment provider sends people back. The address is never trusted: the API says how
 * the payment went.
 */
export function ReturnPage() {
  const sent = useBookingStore((store) => store.lastPaid);
  return (
    <div className="flex min-h-[calc(100dvh-var(--top))] flex-col">
      {sent ? <PaymentResult key={sent.reference} {...sent} /> : <Unknown />}
    </div>
  );
}

function PaymentResult({ reference, showtimeId }: { reference: string; showtimeId: string }) {
  const { t } = useTranslation('booking');
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const isChecking = useNow() - startedAt < CHECK_FOR;
  const booking = useBooking(reference, isChecking && CHECK_EVERY);
  const status = booking.data?.status;
  const checkAgain = () => {
    setStartedAt(Date.now());
    void booking.refetch();
  };

  if (status === 'failed') return <Failed showtimeId={showtimeId} />;
  if (status && status !== 'pending') return <Navigate to={`/tickets/${reference}`} replace />;
  if (booking.error instanceof ApiError && booking.error.status in { 401: 1, 403: 1, 404: 1 }) {
    return <Unknown />;
  }
  if (isChecking) {
    return (
      <StopScreen title={t('return.checking')}>
        <p role="status">{t('return.checkingText')}</p>
        <span aria-hidden="true" className="motion-breathe mt-6 block h-0.5 w-40 bg-action" />
      </StopScreen>
    );
  }
  if (!status && booking.error) {
    return (
      <div className="side-padding">
        <ErrorState error={booking.error} onRetry={checkAgain} />
      </div>
    );
  }
  return (
    <StopScreen
      title={t('return.pending')}
      actions={
        <Button size="large" look="second" onClick={checkAgain}>
          {t('return.check')}
        </Button>
      }
    >
      <p>{t('return.pendingText')}</p>
      <p className="font-semibold text-text">{t('return.reference', { reference })}</p>
    </StopScreen>
  );
}

function Failed({ showtimeId }: { showtimeId: string }) {
  const { t } = useTranslation('booking');
  const { holdId } = useDraft(showtimeId);
  const hold = useHold(holdId);
  const now = useNow();
  const until = hold.data?.expiresAt;
  const isHeld = until !== undefined && !hold.error && Date.parse(until) > now;
  const isAsking = holdId !== null && hold.isPending;
  let actions: ReactNode;
  if (!isAsking) {
    actions = (
      <ButtonLink to={`/book/${showtimeId}/${isHeld ? 'payment' : 'seats'}`} size="large">
        {t(isHeld ? 'return.again' : 'return.seats')}
      </ButtonLink>
    );
  }
  return (
    <StopScreen title={t('return.failed')} actions={actions}>
      {isHeld ? (
        <>
          <p>{t('return.failedText')}</p>
          <p>{t('return.stillHeld', { time: formatTime(until) })}</p>
        </>
      ) : (
        !isAsking && <p>{t('return.notHeld')}</p>
      )}
    </StopScreen>
  );
}

function Unknown() {
  const { t } = useTranslation('booking');
  return (
    <StopScreen
      title={t('return.unknown')}
      actions={
        <ButtonLink to="/visit" look="second" size="large">
          {t('ticket.contact')}
        </ButtonLink>
      }
    >
      <p>{t('return.unknownText')}</p>
    </StopScreen>
  );
}
