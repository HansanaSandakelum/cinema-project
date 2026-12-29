import { useTranslation } from 'react-i18next';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';

/** Stands in for a route until its phase is built. Delete this file at the end of phase 6. */
export function LaterPage({ phase }: { phase: number }) {
  const { t } = useTranslation();
  return (
    <div className="side-padding py-16">
      <PageMeta title={t('later.title')} />
      <div className="overflow-hidden pb-[0.12em]">
        <PageTitle className="display animate-letters text-hero">{t('later.title')}</PageTitle>
      </div>
      <p className="motion-seen mt-5 text-xl text-mist">{t('later.text', { phase })}</p>
    </div>
  );
}
