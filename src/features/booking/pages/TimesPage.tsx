import '../text';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import { useMovies, type Movie } from '@/features/movies';
import { canBook, upcomingByDay, useWeekOfShowtimes } from '@/features/showtimes';
import {
  addDays,
  formatDayMonth,
  formatLongDate,
  formatWeekday,
  toCinemaDate,
} from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { ButtonLink } from '@/shared/ui/Button';
import { DayTiles } from '@/shared/ui/DayTiles';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMoveBooking } from '../api/bookingQueries';
import { BookingFrame } from '../components/flow/BookingFrame';
import { StopScreen } from '../components/flow/StopScreen';
import type { ChangingTime } from '../components/flow/steps';
import { TimeList } from '../components/times/TimeList';

const DAYS = 7;

const changingFrom = (state: unknown): string | undefined =>
  (state as Partial<ChangingTime> | null)?.changing;

/** Step 1: the day and the time. One press on a time carries on. */
export function TimesPage() {
  const { t } = useTranslation('booking');
  const { slug = '' } = useParams();
  const changing = changingFrom(useLocation().state);
  const movies = useMovies();
  const movie = movies.data?.find((one) => one.slug === slug);
  const back = changing
    ? { to: `/book/${changing}/seats`, label: t('bar.toSeats') }
    : { to: movie ? `/movies/${slug}` : '/movies', label: t('bar.toMovie') };

  const content = () => {
    if (movie?.status === 'coming_soon') {
      return (
        <StopScreen title={t('times.soon')} actions={<AllMovies />}>
          <p>{t('times.soonText', { date: formatDayMonth(movie.releaseDate) })}</p>
        </StopScreen>
      );
    }
    if (movie) return <Times movie={movie} changing={changing} />;
    if (movies.data) {
      return (
        <StopScreen title={t('times.missing')} actions={<AllMovies />}>
          <p>{t('times.missingText')}</p>
        </StopScreen>
      );
    }
    return (
      <div className="side-padding flex-1 py-8">
        <PageMeta title={t('times.meta')} personal />
        <PageTitle className="sr-only">{t('times.title')}</PageTitle>
        {movies.isError ? (
          <ErrorState
            error={movies.error}
            onRetry={() => void movies.refetch()}
            retrying={movies.isFetching}
          />
        ) : (
          <Waiting />
        )}
      </div>
    );
  };
  return (
    <BookingFrame step="time" links={{}} back={back}>
      {content()}
    </BookingFrame>
  );
}

function Times({ movie, changing }: { movie: Movie; changing: string | undefined }) {
  const { t } = useTranslation(['booking', 'common']);
  const now = useNow(30_000);
  const today = toCinemaDate(new Date(now));
  const week = useWeekOfShowtimes(today);
  const current = week.data?.find(({ id }) => id === changing);
  const move = useMoveBooking();
  const [picked, setPicked] = useState<string>();

  const showings = (week.data ?? []).filter(({ movieId }) => movieId === movie.id);
  const days = upcomingByDay(showings, now);
  const firstOpen = days.find((day) => day.showings.some((one) => canBook(one, now))) ?? days[0];
  const day = picked ?? (current && toCinemaDate(current.startsAt)) ?? firstOpen?.date ?? today;
  const tiles = Array.from({ length: DAYS }, (_, index) => addDays(today, index)).map((date) => ({
    value: date,
    top: date === today ? t('common:today') : formatWeekday(date),
    main: String(Number(date.slice(8))),
    name: formatLongDate(date),
    dimmed: !days.some((one) => one.date === date),
  }));

  return (
    <div className="side-padding flex flex-1 flex-col pt-8 pb-10 max-sm:pt-5">
      <PageMeta
        title={`${t('times.meta')}, ${movie.title}`}
        description={t('times.description', { title: movie.title })}
        image={movie.backdropUrl ?? movie.posterUrl}
      />
      <div className="mx-auto flex w-full max-w-280 gap-[4vw]">
        {movie.posterUrl && (
          <img
            src={movie.posterUrl}
            alt=""
            width={280}
            height={420}
            className="motion-seen aspect-2/3 w-70 shrink-0 self-start object-cover max-lg:hidden"
          />
        )}
        <div className="min-w-0 flex-1">
          <PageTitle className="display text-[clamp(2.75rem,5vw,5.5rem)]">
            {t('times.title')}
          </PageTitle>
          <p className="motion-seen mt-2 text-xl text-mist">{movie.title}</p>
          {changing && <p className="motion-seen mt-3 text-action">{t('times.changing')}</p>}
          {week.data ? (
            days.length === 0 ? (
              <div className="mt-8">
                <p className="text-xl">{t('times.noneAtAll')}</p>
                <div className="mt-6">
                  <AllMovies />
                </div>
              </div>
            ) : (
              <>
                <div className="mt-7 max-sm:[&_button]:basis-9">
                  <DayTiles label={t('times.days')} days={tiles} value={day} onChange={setPicked} />
                </div>
                <TimeList
                  key={day}
                  showings={days.find((one) => one.date === day)?.showings ?? []}
                  now={now}
                  current={changing}
                  onPick={(id) => {
                    if (changing && changing !== id) move(changing, id);
                  }}
                />
              </>
            )
          ) : week.isError ? (
            <ErrorState
              error={week.error}
              onRetry={() => void week.refetch()}
              retrying={week.isFetching}
            />
          ) : (
            <Waiting />
          )}
        </div>
      </div>
    </div>
  );
}

function AllMovies() {
  const { t } = useTranslation('booking');
  return (
    <ButtonLink to="/movies" size="large">
      {t('closed.movies')}
    </ButtonLink>
  );
}

const Waiting = () => (
  <SkeletonGroup className="mt-7 space-y-5">
    <Skeleton className="h-17 max-w-xl" />
    <Skeleton className="h-28" />
    <Skeleton className="h-28" />
  </SkeletonGroup>
);
