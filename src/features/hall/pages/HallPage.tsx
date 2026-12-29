import '../text';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta } from '@/shared/ui/PageTitle';
import { usePageAction } from '@/shared/ui/pageAction';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useHall } from '../api/hallQueries';
import { HallHero } from '../components/HallHero';
import { SeatSection } from '../components/SeatSection';

export function HallPage() {
  const { t } = useTranslation('hall');
  usePageAction({ label: t('find'), to: '/movies' });
  return (
    <>
      <PageMeta title={t('meta')} description={t('description')} />
      <div className="-mt-(--top)">
        <HallHero level={1} />
      </div>
      <section className="side-padding flex flex-col justify-center gap-14 pt-16 pb-14 lg:min-h-[min(100dvh,62.5vw)] lg:pt-25">
        <SeatSection />
        <HallFacts />
      </section>
    </>
  );
}

function HallFacts() {
  const { t } = useTranslation('hall');
  const { data: hall, isError, error, refetch, isFetching } = useHall();
  if (isError && !hall) {
    return <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />;
  }
  if (!hall) {
    return (
      <SkeletonGroup>
        <Skeleton className="h-9" />
      </SkeletonGroup>
    );
  }
  const facts = [
    t('seats', { count: hall.seatCount }),
    t('wheelchairs', { count: hall.accessibleSeatCount }),
    ...hall.features,
  ];
  return (
    <ul
      aria-label={t('facts')}
      className="motion-reveal grid grid-cols-[repeat(auto-fit,minmax(min(13rem,100%),1fr))] gap-6 text-[1.5625rem] leading-tight font-medium tracking-[-0.03em]"
    >
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  );
}
