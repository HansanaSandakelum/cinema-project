import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/shared/ui/Button';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="side-padding py-16">
      <PageMeta title={t('notFound.title')} personal />
      <div className="overflow-hidden pb-[0.12em]">
        <PageTitle className="display animate-letters text-hero">{t('notFound.title')}</PageTitle>
      </div>
      <p className="motion-seen mt-5 text-xl text-mist">{t('notFound.text')}</p>
      <ButtonLink to="/movies" size="large" className="motion-seen mt-8">
        {t('notFound.action')}
      </ButtonLink>
    </div>
  );
}
