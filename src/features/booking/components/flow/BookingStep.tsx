import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Navigate, Outlet } from 'react-router';
import type { Movie } from '@/features/movies';
import { hasStarted, type Showtime } from '@/features/showtimes';
import { ApiError } from '@/shared/api/errors';
import { useNow } from '@/shared/lib/useNow';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useBooking } from '../../api/bookingQueries';
import { useBookingStore, useDraft } from '../../model/store';
import { BookingFlowContext, type BookingFlow } from './bookingFlow';
import { StopScreen } from './StopScreen';
import type { Step } from './steps';
import type { CheckedHold } from './useCheckedHold';

interface BookingStepProps {
  showtimeId: string;
  step: Step;
  showtime: UseQueryResult<Showtime>;
  movies: UseQueryResult<Movie[]>;
  movie: Movie | undefined;
  checked: CheckedHold;
}

/** Opens a step only when everything it needs is there. Otherwise it says why not. */
export function BookingStep(props: BookingStepProps) {
  const { showtimeId, step, showtime, movies, movie, checked } = props;
  const draft = useDraft(showtimeId);
  const sent = useBooking(draft.reference);
  const now = useNow(15_000);

  const failed = [showtime, movies].find(({ isError, data }) => isError && !data);
  const isMissing =
    (failed?.error instanceof ApiError && failed.error.code === 'NOT_FOUND') ||
    (showtime.data && movies.data && !movie);
  if (isMissing) return <Closed reason="missing" />;
  if (failed) return <Problem query={failed} />;
  // Somebody paid and then came back here. The seats are theirs already.
  if (sent.data?.status === 'paid') {
    return <Navigate to={`/tickets/${sent.data.reference}`} replace />;
  }
  if (!showtime.data || !movie || (draft.reference && sent.isPending)) return <Waiting />;

  if (step === 'seats') {
    if (hasStarted(showtime.data, now)) return <Closed reason="started" movie={movie} />;
    if (showtime.data.availability === 'sold_out' && !draft.holdId) {
      return <Closed reason="soldOut" movie={movie} />;
    }
  } else {
    if (checked.hasEnded) return <HoldEnded showtimeId={showtimeId} />;
    if (!draft.holdId) return <Navigate to={`/book/${showtimeId}/seats`} replace />;
    if (checked.error) {
      return (
        <div className="side-padding flex-1">
          <ErrorState error={checked.error} onRetry={checked.recheck} />
        </div>
      );
    }
    if (!checked.hold) return <Waiting />;
  }

  const flow: BookingFlow = {
    showtime: showtime.data,
    movie,
    draft,
    hold: checked.hold,
    holdChecked: checked.isChecked,
    recheckHold: checked.recheck,
  };
  return (
    <BookingFlowContext value={flow}>
      <Outlet />
    </BookingFlowContext>
  );
}

function HoldEnded({ showtimeId }: { showtimeId: string }) {
  const { t } = useTranslation('booking');
  const change = useBookingStore((store) => store.change);
  const hasFood = Object.keys(useDraft(showtimeId).food).length > 0;
  return (
    <StopScreen
      title={t('hold.endedTitle')}
      actions={
        // Without a hold, the layout opens the seats.
        <Button size="large" onClick={() => change(showtimeId, { holdId: null })}>
          {t('hold.again')}
        </Button>
      }
    >
      <p>{t('hold.endedText')}</p>
      {hasFood && <p>{t('hold.endedFood')}</p>}
    </StopScreen>
  );
}

function Closed({ reason, movie }: { reason: 'missing' | 'started' | 'soldOut'; movie?: Movie }) {
  const { t } = useTranslation('booking');
  return (
    <StopScreen
      title={t('closed.title')}
      actions={
        <ButtonLink to={movie ? `/movies/${movie.slug}/tickets` : '/movies'} size="large">
          {t(movie ? 'closed.action' : 'closed.movies')}
        </ButtonLink>
      }
    >
      <p>{t(`closed.${reason}`)}</p>
    </StopScreen>
  );
}

function Problem({ query }: { query: UseQueryResult<unknown> }) {
  return (
    <div className="side-padding flex-1">
      <ErrorState
        error={query.error}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    </div>
  );
}

const Waiting = () => (
  <SkeletonGroup className="side-padding flex flex-1 gap-[4vw] py-8 max-lg:flex-col-reverse">
    <Skeleton className="min-h-[50vh] flex-1" />
    <Skeleton className="min-h-40 lg:w-85" />
  </SkeletonGroup>
);
