import '../text';
import { useTranslation } from 'react-i18next';
import { useWeekOfShowtimes, type Showtime } from '@/features/showtimes';
import { toCinemaDate, type CinemaDate } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMovies } from '../api/movieQueries';
import { FilterRow } from '../components/list/FilterRow';
import { useOpenCard } from '../components/list/useOpenCard';
import { MovieCard } from '../components/list/MovieCard';
import { useCatalogueFilters } from '../components/list/useCatalogueFilters';
import { useReminder } from '../components/useReminder';
import { catalogue, type CatalogueFilters } from '../model/catalogue';
import type { Movie } from '../model/schemas';

export function MoviesPage() {
  const { t } = useTranslation('movies');
  const now = useNow(30_000);
  const today = toCinemaDate(new Date(now));
  const movies = useMovies();
  const week = useWeekOfShowtimes(today);
  const state = useCatalogueFilters();
  const failed = [movies, week].find((query) => query.isError && !query.data);

  return (
    <div className="side-padding pt-4.5 pb-11">
      <PageMeta title={t('list.title')} description={t('list.description')} />
      <PageTitle className="sr-only">{t('list.title')}</PageTitle>
      <FilterRow movies={movies.data ?? []} today={today} state={state} />
      <div className="@container mt-7.5">
        {failed ? (
          <ErrorState
            error={failed.error}
            onRetry={() => void failed.refetch()}
            retrying={failed.isFetching}
          />
        ) : movies.data && week.data ? (
          <Catalogue
            movies={movies.data}
            showings={week.data}
            filters={state.filters}
            onClear={state.clear}
            today={today}
            now={now}
          />
        ) : (
          <CatalogueSkeleton />
        )}
      </div>
    </div>
  );
}

interface CatalogueProps {
  movies: Movie[];
  showings: Showtime[];
  filters: CatalogueFilters;
  onClear: () => void;
  today: CinemaDate;
  now: number;
}

function Catalogue({ movies, showings, filters, onClear, today, now }: CatalogueProps) {
  const { t } = useTranslation('movies');
  const reminder = useReminder();
  const openCard = useOpenCard(reminder);
  const groups = catalogue(movies, showings, filters, now);
  const order = groups.flatMap(({ items }) => items.map(({ movie }) => movie.id));

  if (groups.length === 0) {
    return (
      <EmptyState
        title={t('list.none')}
        action={
          <Button size="large" onClick={onClear}>
            {t('list.showAll')}
          </Button>
        }
      />
    );
  }
  return (
    <>
      <div className="flex flex-wrap gap-x-3 gap-y-13 min-[760px]:gap-x-5">
        {groups.map(({ category, items }) => (
          <section key={category} className="max-w-full">
            <h2 className="mb-3.5 text-section leading-[1.12] font-medium tracking-[-0.035em]">
              {category}
            </h2>
            <div className="flex flex-wrap gap-x-3 gap-y-9 min-[760px]:gap-x-5">
              {items.map((item) => (
                <MovieCard
                  key={item.movie.id}
                  item={item}
                  today={today}
                  {...openCard(item.movie.id)}
                  reminder={reminder}
                  index={order.indexOf(item.movie.id)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      {reminder.dialog}
    </>
  );
}

function CatalogueSkeleton() {
  return (
    <SkeletonGroup className="grid grid-cols-2 gap-x-3 gap-y-13 min-[760px]:grid-cols-3 min-[760px]:gap-x-5 min-[1000px]:grid-cols-5">
      {Array.from({ length: 10 }, (_, index) => (
        <span key={index}>
          <Skeleton className="mb-3.5 h-7 w-28" />
          <Skeleton className="aspect-2/3" />
          <Skeleton className="mt-3 h-5 w-3/4" />
        </span>
      ))}
    </SkeletonGroup>
  );
}
