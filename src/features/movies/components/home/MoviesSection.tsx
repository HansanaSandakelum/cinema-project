import '../../text';
import { useTranslation } from 'react-i18next';
import { useWeekOfShowtimes } from '@/features/showtimes';
import { toCinemaDate } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { ErrorState } from '@/shared/ui/ErrorState';
import { HomeSection } from '@/shared/ui/HomeSection';
import { SideScroller } from '@/shared/ui/SideScroller';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMovies } from '../../api/movieQueries';
import { catalogue } from '../../model/catalogue';
import { MovieCard } from '../list/MovieCard';
import { useOpenCard } from '../list/useOpenCard';
import { useReminder } from '../useReminder';

const cardWidth =
  'w-[min(62vw,17rem)] shrink-0 snap-start lg:w-[clamp(14rem,min(19vw,38vh),26rem)]';

/** Every poster in one row that scrolls sideways. Movies that are showing come first. */
export function MoviesSection() {
  const { t } = useTranslation('movies');
  const now = useNow(30_000);
  const today = toCinemaDate(new Date(now));
  const movies = useMovies();
  const week = useWeekOfShowtimes(today);
  const reminder = useReminder();
  const openCard = useOpenCard(reminder);
  const failed = [movies, week].find((query) => query.isError && !query.data);

  const items = catalogue(movies.data ?? [], week.data ?? [], {}, now).flatMap(
    (group) => group.items,
  );
  const isSoon = ({ movie }: (typeof items)[number]) => movie.status === 'coming_soon';
  const row = [...items.filter((item) => !isSoon(item)), ...items.filter(isSoon)];

  return (
    <HomeSection title={t('home.movies')} to="/movies" linkText={t('home.seeMovies')}>
      {failed ? (
        <ErrorState
          error={failed.error}
          onRetry={() => void failed.refetch()}
          retrying={failed.isFetching}
        />
      ) : movies.data && week.data ? (
        <SideScroller
          previous={t('home.moviesBack')}
          next={t('home.moviesOn')}
          className="motion-reveal -mx-4.5 snap-x scroll-px-4.5 gap-3 px-4.5 sm:-mx-9 sm:scroll-px-9 sm:gap-5 sm:px-9"
        >
          {row.map((item, index) => (
            <MovieCard
              key={item.movie.id}
              item={item}
              today={today}
              {...openCard(item.movie.id)}
              reminder={reminder}
              index={index}
              width={cardWidth}
              panel="buy"
            />
          ))}
        </SideScroller>
      ) : (
        <SkeletonGroup className="flex gap-3 overflow-hidden sm:gap-5">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className={`aspect-2/3 ${cardWidth}`} />
          ))}
        </SkeletonGroup>
      )}
      {reminder.dialog}
    </HomeSection>
  );
}
