import '../../text';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import { useMovies } from '@/features/movies';
import { useShowtime } from '@/features/showtimes';
import { useMediaQuery } from '@/shared/lib/useMediaQuery';
import { useDraft } from '../../model/store';
import { BookingBarContext, type BookingBarContent } from './barContent';
import { BookingFrame } from './BookingFrame';
import { BookingStep } from './BookingStep';
import { HoldLine } from './HoldLine';
import { Order } from './Order';
import { OrderPanel } from './OrderPanel';
import { stepLinks, stepOf } from './steps';
import { useCheckedHold } from './useCheckedHold';

/** The steps after a time is chosen. Beside them, or behind the total, is the order so far. */
export function BookingLayout() {
  const { t } = useTranslation('booking');
  const { showtimeId = '' } = useParams();
  const step = stepOf(useLocation().pathname);
  const [bar, setBar] = useState<BookingBarContent | null>(null);
  const showtime = useShowtime(showtimeId);
  const movies = useMovies();
  const movie = movies.data?.find(({ id }) => id === showtime.data?.movieId);
  const draft = useDraft(showtimeId);
  const checked = useCheckedHold(draft.holdId);
  const isWide = useMediaQuery('(width >= 65rem)');

  const links = stepLinks(showtimeId, movie?.slug);
  const back =
    step === 'payment'
      ? { to: `/book/${showtimeId}/food`, label: t('bar.toFood') }
      : step === 'food'
        ? { to: `/book/${showtimeId}/seats`, label: t('bar.toSeats') }
        : { to: movie ? `/movies/${movie.slug}` : '/movies', label: t('bar.toMovie') };
  const order = bar && movie && showtime.data && (
    <Order
      step={step}
      links={links}
      movie={movie}
      showtime={showtime.data}
      draft={draft}
      content={bar}
    />
  );
  const hold = step !== 'seats' && checked.hold && (
    <HoldLine until={checked.hold.expiresAt} onEnd={checked.end} inPanel={isWide} />
  );

  return (
    <BookingBarContext value={setBar}>
      <BookingFrame
        step={step}
        links={links}
        back={back}
        content={bar}
        order={isWide ? undefined : order}
      >
        {!isWide && hold}
        <div className="flex flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <BookingStep
              key={showtimeId}
              showtimeId={showtimeId}
              step={step}
              showtime={showtime}
              movies={movies}
              movie={movie}
              checked={checked}
            />
          </div>
          {isWide && bar && order && (
            <OrderPanel content={bar} hold={hold}>
              {order}
            </OrderPanel>
          )}
        </div>
      </BookingFrame>
    </BookingBarContext>
  );
}
