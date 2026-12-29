import '../text';
import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';

/**
 * One of the approved logos from https://www.themoviedb.org/about/logos-attribution, unchanged.
 * Save it as src/assets/tmdb-logo.svg and it appears here.
 */
const [logo] = Object.values(
  import.meta.glob<string>('@/assets/tmdb-logo.svg', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
);

export function CreditsPage() {
  const { t } = useTranslation('company');
  return (
    <div className="side-padding py-16">
      <PageMeta title={t('credits.title')} description={t('credits.description')} />
      <RisingTitle text={t('credits.title')} className="text-hero" />
      <div className="motion-seen mt-10 max-w-[34em] text-xl leading-[1.4]">
        {logo && <img src={logo} alt={t('credits.logo')} className="mb-7 h-5 w-auto" />}
        <p>{t('credits.source')}</p>
        <p className="mt-4">{t('credits.notice')}</p>
        <a
          href="https://www.themoviedb.org"
          className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-action"
        >
          {t('credits.visit')}
        </a>
      </div>
    </div>
  );
}
