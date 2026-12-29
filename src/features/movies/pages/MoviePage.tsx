import '../text';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { canBook, upcomingByDay, useWeekOfShowtimes } from '@/features/showtimes';
import { ApiError } from '@/shared/api/errors';
import { formatDayMonth, formatWeekday, formatTime, toCinemaDate } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { ButtonLink } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { CloseIcon } from '@/shared/ui/icons';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { usePageAction } from '@/shared/ui/pageAction';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMovie } from '../api/movieQueries';
import { MovieBackdrop } from '../components/movie/MovieBackdrop';
import { MovieTimes } from '../components/movie/MovieTimes';
import { TrailerButton } from '../components/movie/TrailerButton';
import { movieFacts } from '../components/useMovieFacts';
import { useReminder } from '../components/useReminder';
import type { Movie } from '../model/schemas';
import { titleLang } from '../model/titleLang';

export function MoviePage() {
  const { t } = useTranslation('movies');
  const { slug = '' } = useParams();
  const { data: movie, error, refetch, isFetching } = useMovie(slug);

  if (movie) return <MovieReady key={movie.id} movie={movie} />;
  if (!error) return <MovieSkeleton />;
  const isMissing = error instanceof ApiError && error.code === 'NOT_FOUND';
  return (
    <div className="side-padding pt-6">
      <PageMeta title={t('movie.missing')} />
      <PageTitle className="sr-only">{t('movie.missing')}</PageTitle>
      {isMissing ? (
        <EmptyState
          title={t('movie.missing')}
          text={t('movie.missingText')}
          action={
            <ButtonLink to="/movies" size="large">
              {t('list.showAll')}
            </ButtonLink>
          }
        />
      ) : (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      )}
    </div>
  );
}

/** The showing that was chosen on the page before this one, if any. */
const cameFrom = (state: unknown) =>
  (state as { showtimeId?: string } | null)?.showtimeId ?? undefined;

function MovieReady({ movie }: { movie: Movie }) {
  const { t } = useTranslation('movies');
  const now = useNow(30_000);
  const today = toCinemaDate(new Date(now));
  const week = useWeekOfShowtimes(today);
  const [picked, setPicked] = useState(cameFrom(useLocation().state));
  const reminder = useReminder();
  const isSoon = movie.status === 'coming_soon';

  const showings = (week.data ?? []).filter(({ movieId }) => movieId === movie.id);
  const days = upcomingByDay(showings, now);
  const bookable = days.flatMap((day) => day.showings).filter((one) => canBook(one, now));
  const selected = bookable.find(({ id }) => id === picked) ?? bookable[0];

  usePageAction(
    isSoon
      ? {
          label: reminder.label(movie),
          onPress: reminder.isSet(movie) ? undefined : () => reminder.ask(movie),
        }
      : selected
        ? { label: bookLabel(selected.startsAt), to: `/book/${selected.id}/seats` }
        : null,
  );

  function bookLabel(startsAt: string) {
    const date = toCinemaDate(startsAt);
    const time = formatTime(startsAt);
    return date === today ? t('book', { time }) : t('bookOn', { day: formatWeekday(date), time });
  }

  return (
    <article className="relative -mt-(--top) flex min-h-[max(100dvh,42.5rem)] flex-col pt-(--top)">
      <PageMeta title={movie.title} description={movie.synopsis} image={movie.posterUrl} />
      <MovieBackdrop movie={movie} />
      <CloseLink />
      {movie.trailerUrl && (
        <TrailerButton
          title={movie.title}
          url={movie.trailerUrl}
          className="absolute top-30 left-1/2 z-3 -translate-x-1/2 sm:top-auto sm:right-9 sm:bottom-6 sm:left-auto sm:translate-x-0"
        />
      )}
      <div className="side-padding relative z-2 flex flex-1 flex-col pt-8 pb-26 max-sm:mt-[62vw] max-sm:justify-end max-sm:bg-linear-to-b max-sm:from-page/0 max-sm:to-page max-sm:to-[9rem] max-sm:pt-24 sm:pb-9">
        <RisingTitle text={movie.title} className="text-hero sm:max-w-[56vw]" />
        {movie.originalTitle && (
          <p
            lang={titleLang(movie.language)}
            className="motion-seen mt-3.5 text-[1.75rem] leading-tight text-action"
          >
            {movie.originalTitle}
          </p>
        )}
        <p className="motion-seen mt-3.5 max-w-[27em] text-xl sm:max-lg:max-w-[50vw] leading-[1.4]">
          {movie.synopsis}
        </p>
        <p className="motion-seen mt-4">
          {movieFacts(movie)}
          {isSoon && `. ${t('movie.inCinemas', { date: formatDayMonth(movie.releaseDate) })}`}
        </p>
        <Credits movie={movie} />
        {!isSoon && (
          <div className="motion-seen mt-6.5 sm:pr-28">
            {week.data ? (
              <MovieTimes
                days={days}
                today={today}
                now={now}
                selected={selected}
                onSelect={setPicked}
              />
            ) : week.isError ? (
              <ErrorState
                error={week.error}
                onRetry={() => void week.refetch()}
                retrying={week.isFetching}
              />
            ) : (
              <SkeletonGroup>
                <Skeleton className="h-24 max-w-xl" />
              </SkeletonGroup>
            )}
          </div>
        )}
      </div>
      {reminder.dialog}
    </article>
  );
}

function Credits({ movie }: { movie: Movie }) {
  const { t } = useTranslation('movies');
  const lines = [
    [t('movie.director'), movie.director],
    [t('movie.cast'), movie.cast.map(({ name }) => name).join(', ')],
  ].filter(([, names]) => names);
  return (
    <dl className="motion-seen grid grid-cols-[5.75rem_minmax(0,24em)] gap-y-1 pt-8 text-base sm:mt-auto">
      {lines.map(([label, names]) => (
        <div key={label} className="contents">
          <dt className="text-mist">{label}</dt>
          <dd>{names}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Goes back to where the visitor was. Someone who opened the address directly goes to all movies. */
function CloseLink() {
  const { t } = useTranslation('movies');
  const { key } = useLocation();
  const navigate = useNavigate();
  return (
    <Link
      to="/movies"
      viewTransition
      aria-label={t('movie.close')}
      onClick={(event) => {
        if (key === 'default') return;
        event.preventDefault();
        void navigate(-1);
      }}
      className="motion-press rounded-control absolute top-[calc(var(--top)+1rem)] right-3.5 z-3 flex size-13 items-center justify-center bg-page/75 hover:bg-seat sm:right-6"
    >
      <CloseIcon />
    </Link>
  );
}

function MovieSkeleton() {
  return (
    <SkeletonGroup className="side-padding pt-8">
      <Skeleton className="h-[calc(var(--text-hero)*0.9)] max-w-[56vw]" />
      <Skeleton className="mt-6 h-24 max-w-[33rem]" />
      <Skeleton className="mt-[24vh] h-24 max-w-xl" />
    </SkeletonGroup>
  );
}
