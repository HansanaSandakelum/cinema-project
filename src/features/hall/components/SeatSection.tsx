import { useTranslation } from 'react-i18next';
import { useSeatMap, useWeekOfShowtimes } from '@/features/showtimes';
import { toCinemaDate } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { HallSeats } from './HallSeats';

/** The API gives a seat map for a showing, so the plan comes from the next one. */
export function SeatSection() {
  const { t } = useTranslation('hall');
  const today = toCinemaDate(new Date(useNow(60_000)));
  const week = useWeekOfShowtimes(today);
  const seats = useSeatMap(week.data?.at(-1)?.id);
  const failed = [week, seats].find((query) => query.isError && !query.data);

  if (failed) {
    return (
      <ErrorState
        error={failed.error}
        onRetry={() => void failed.refetch()}
        retrying={failed.isFetching}
      />
    );
  }
  if (seats.data) return <HallSeats map={seats.data} />;
  if (week.data?.length === 0) return <p className="text-xl text-mist">{t('noPlan')}</p>;
  return (
    <SkeletonGroup className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-[5vw]">
      <span className="flex flex-1 flex-col gap-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-[calc(var(--text-title)*0.8)] w-3/5" />
        ))}
      </span>
      <Skeleton className="aspect-[7/4] w-full lg:w-[56vw]" />
    </SkeletonGroup>
  );
}
