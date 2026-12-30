import '../text';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { site } from '@/config/site';
import { ApiError } from '@/shared/api/errors';
import { formatDayMonth, formatTime, formatWeekday, toCinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useBooking } from '../api/bookingQueries';
import { StopScreen } from '../components/flow/StopScreen';
import { TicketView } from '../components/ticket/TicketView';
import type { Booking } from '../model/schemas';
import { useBookingStore } from '../model/store';

/** One booking. The API opens it for its owner only. */
export function TicketPage() {
  const { t } = useTranslation('booking');
  const { reference = '' } = useParams();
  const booking = useBooking(reference);
  const { data, error } = booking;

  // The booking is finished, so the next one for this showing starts empty.
  const paidFor = data?.status === 'paid' ? data.showtime.id : undefined;
  useEffect(() => {
    const { drafts, clear } = useBookingStore.getState();
    if (paidFor && drafts[paidFor]?.reference === reference) clear(paidFor);
  }, [paidFor, reference]);

  if (data?.status === 'paid' && data.qrPayload) {
    return (
      <>
        <PageMeta title={t('ticket.meta')} personal />
        <TicketView booking={data} qrPayload={data.qrPayload} />
      </>
    );
  }
  return (
    <div className="flex min-h-[calc(100dvh-var(--top))] flex-col">
      {data ? (
        <NoTicket
          booking={data}
          onCheck={() => void booking.refetch()}
          isChecking={booking.isFetching}
        />
      ) : !error ? (
        <SkeletonGroup className="side-padding flex flex-1 gap-10 py-10">
          <Skeleton className="flex-1" />
          <Skeleton className="flex-1 max-sm:hidden" />
        </SkeletonGroup>
      ) : error instanceof ApiError && [401, 403, 404].includes(error.status) ? (
        // The same words for all three, so that nobody can find out which references exist.
        <StopScreen
          title={t('ticket.locked')}
          actions={
            <ButtonLink to="/visit" look="second" size="large">
              {t('ticket.contact')}
            </ButtonLink>
          }
        >
          <p>{t('ticket.lockedText', { reference })}</p>
        </StopScreen>
      ) : (
        <div className="side-padding">
          <ErrorState
            error={error}
            onRetry={() => void booking.refetch()}
            retrying={booking.isFetching}
          />
        </div>
      )}
    </div>
  );
}

interface NoTicketProps {
  booking: Booking;
  onCheck: () => void;
  isChecking: boolean;
}

/** Bookings that have no code to show at the door. */
function NoTicket({ booking, onCheck, isChecking }: NoTicketProps) {
  const { status, reference, movie, showtime, total } = booking;
  const { t } = useTranslation(['booking', 'common']);
  const movies = (
    <ButtonLink to="/movies" size="large">
      {t('closed.movies')}
    </ButtonLink>
  );
  const referenceLine = (
    <p className="font-semibold text-text">{t('return.reference', { reference })}</p>
  );
  if (status === 'failed') {
    return (
      <StopScreen title={t('return.failed')} actions={movies}>
        <p>{t('ticket.notPaid')}</p>
      </StopScreen>
    );
  }
  if (status === 'cancelled' || status === 'refunded') {
    const date = toCinemaDate(showtime.startsAt);
    return (
      <StopScreen
        title={t(`ticket.${status}`)}
        actions={
          <ButtonLink to={`/movies/${movie.slug}/tickets`} size="large">
            {t('closed.action')}
          </ButtonLink>
        }
      >
        <p className="text-text">
          {t('ticket.which', {
            movie: movie.title,
            date: `${formatWeekday(date)} ${formatDayMonth(date)}`,
            time: formatTime(showtime.startsAt),
          })}
        </p>
        {total.amount > 0 && <p>{t(`ticket.money.${status}`, { total: formatMoney(total) })}</p>}
        <p>{t('ticket.endedText')}</p>
        {referenceLine}
        <p>{t('ticket.call', { hotline: site.hotline })}</p>
      </StopScreen>
    );
  }
  return (
    <StopScreen
      title={t('return.pending')}
      actions={
        <Button size="large" look="second" onClick={onCheck} loading={isChecking}>
          {t('return.check')}
        </Button>
      }
    >
      <p>{t('return.pendingText')}</p>
      {referenceLine}
    </StopScreen>
  );
}
