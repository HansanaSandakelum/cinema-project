import '../text';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { usePage } from '../api/companyQueries';
import { TextSections } from '../components/TextSections';

export function AboutPage() {
  const { t } = useTranslation('company');
  const { data: page, error, refetch, isFetching } = usePage('about');
  return (
    <section className="relative -mt-(--top) flex min-h-[max(min(100dvh,62.5vw),42.5rem)] flex-col justify-end">
      <PageMeta title={t('about.meta')} description={t('about.description')} />
      <div className="motion-sliver absolute inset-0 flex items-center justify-center bg-panel text-mist">
        {t('about.photo')}
      </div>
      <div className="side-padding relative pt-[calc(var(--top)+16rem)] pb-11">
        {page ? (
          <div className="flex flex-wrap items-end justify-between gap-6">
            <RisingTitle
              text={page.title}
              className="max-w-[7.5em] text-[clamp(2.875rem,7.6vw,10.625rem)]"
            />
            <div className="motion-seen max-w-[22em]">
              <TextSections sections={page.sections} />
            </div>
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
        ) : (
          <SkeletonGroup>
            <Skeleton className="h-40 max-w-[50vw]" />
          </SkeletonGroup>
        )}
      </div>
    </section>
  );
}
