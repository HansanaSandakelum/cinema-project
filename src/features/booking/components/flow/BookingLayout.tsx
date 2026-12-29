import '../../text';
import { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import { useMovies } from '@/features/movies';
import { useShowtime } from '@/features/showtimes';
import { testBarHeight, TestSiteBar } from '@/shared/ui/TestSiteBar';
import { useDraft } from '../../model/store';
import { BookingBar, PhoneBookingBar } from './BookingBar';
import { BookingBarContext, type BookingBarContent } from './barContent';
import { BookingStep } from './BookingStep';
import { HoldLine } from './HoldLine';
import { stepOf } from './steps';
import { useCheckedHold } from './useCheckedHold';

/** The frame around the three steps: its own bar, the hold line, and the checks before a step. */
export function BookingLayout() {
  const { t } = useTranslation('booking');
  const { showtimeId = '' } = useParams();
  const step = stepOf(useLocation().pathname);
  const [bar, setBar] = useState<BookingBarContent | null>(null);
  const showtime = useShowtime(showtimeId);
  const movies = useMovies();
  const movie = movies.data?.find(({ id }) => id === showtime.data?.movieId);
  const checked = useCheckedHold(useDraft(showtimeId).holdId);

  const back =
    step === 'payment'
      ? { to: `/book/${showtimeId}/food`, label: t('bar.toFood') }
      : step === 'food'
        ? { to: `/book/${showtimeId}/seats`, label: t('bar.toSeats') }
        : { to: movie ? `/movies/${movie.slug}` : '/movies', label: t('bar.toMovie') };

  return (
    <BookingBarContext value={setBar}>
      <div
        style={{ '--test-bar': testBarHeight } as CSSProperties}
        className="[--top:var(--test-bar)] sm:[--top:calc(var(--test-bar)+4.25rem)]"
      >
        <div className="fixed inset-x-0 top-0 z-40">
          <TestSiteBar />
          <BookingBar showtimeId={showtimeId} step={step} back={back} content={bar} />
        </div>
        <main id="content" className="flex min-h-dvh flex-col pt-(--top) max-sm:pb-24">
          {step !== 'seats' && checked.hold && (
            <HoldLine until={checked.hold.expiresAt} onEnd={checked.end} />
          )}
          <BookingStep
            key={showtimeId}
            showtimeId={showtimeId}
            step={step}
            showtime={showtime}
            movies={movies}
            movie={movie}
            checked={checked}
          />
        </main>
        <PhoneBookingBar back={back} content={bar} />
      </div>
    </BookingBarContext>
  );
}
