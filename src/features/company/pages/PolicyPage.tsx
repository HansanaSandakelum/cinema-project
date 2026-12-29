import '../text';
import { useTranslation } from 'react-i18next';
import { useMatch } from 'react-router';
import { site } from '@/config/site';
import { formatDayMonth } from '@/shared/lib/dates';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { usePage } from '../api/companyQueries';
import { TextSections } from '../components/TextSections';

export function PolicyPage() {
  const { t } = useTranslation('company');
  const slug = useMatch('/policies/:slug')?.params.slug ?? '';
  const { data: page, error, refetch, isFetching } = usePage(slug);

  if (error && !page) {
    return (
      <div className="side-padding pt-6">
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      </div>
    );
  }
  if (!page) {
    return (
      <SkeletonGroup className="side-padding py-16">
        <Skeleton className="h-[calc(var(--text-hero)*0.9)] max-w-[40vw]" />
        <Skeleton className="mt-10 h-64 max-w-[36rem]" />
      </SkeletonGroup>
    );
  }
  const updated = `${formatDayMonth(page.updatedAt)} ${page.updatedAt.slice(0, 4)}`;
  return (
    <article className="side-padding py-16">
      <PageMeta
        title={page.title}
        description={t('policy.description', { title: page.title, name: site.name })}
      />
      <RisingTitle key={slug} text={page.title} className="text-hero" />
      <p className="motion-seen mt-4 text-soft">{t('policy.updated', { date: updated })}</p>
      <div className="motion-seen mt-12">
        <TextSections sections={page.sections} />
      </div>
    </article>
  );
}
