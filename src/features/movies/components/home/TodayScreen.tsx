import '../../text';
import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { useWeekOfShowtimes, type Showtime } from '@/features/showtimes';
import { toCinemaDate } from '@/shared/lib/dates';
import { useIsPhone } from '@/shared/lib/useMediaQuery';
import { useNow } from '@/shared/lib/useNow';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { useMovies } from '../../api/movieQueries';
import { HomePhone } from './HomePhone';
import { HomeSkeleton } from './HomeSkeleton';
import { HomeWide } from './HomeWide';
import { useHome } from './useHome';
import { useReminder } from '../useReminder';
import type { Movie } from '../../model/schemas';

/** The first screen of the home page: the showings of a day. */
export function TodayScreen() {
  const { t } = useTranslation('movies');
  const now = useNow(30_000);
  const movies = useMovies();
  const week = useWeekOfShowtimes(toCinemaDate(new Date(now)));
  const failed = [movies, week].find((query) => query.isError && !query.data);

  return (
    <>
      <PageMeta title={t('home.meta')} description={t('home.description')} />
      <PageTitle className="sr-only">{t('home.title', { name: site.name })}</PageTitle>
      {failed ? (
        <div className="side-padding pt-6">
          <ErrorState
            error={failed.error}
            onRetry={() => void failed.refetch()}
            retrying={failed.isFetching}
          />
        </div>
      ) : movies.data && week.data ? (
        <HomeReady movies={movies.data} showings={week.data} now={now} />
      ) : (
        <HomeSkeleton />
      )}
    </>
  );
}

interface HomeReadyProps {
  movies: Movie[];
  showings: Showtime[];
  now: number;
}

function HomeReady({ movies, showings, now }: HomeReadyProps) {
  const today = toCinemaDate(new Date(now));
  const home = useHome(movies, showings, today, now);
  const reminder = useReminder();
  const Layout = useIsPhone() ? HomePhone : HomeWide;
  return (
    <>
      <Layout home={home} today={today} reminder={reminder} />
      {reminder.dialog}
    </>
  );
}
