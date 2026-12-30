import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';

/** Height of the bar. Layouts add it to their own top space. */
export const testBarHeight = site.isTestSite ? '2rem' : '0rem';

export function TestSiteBar() {
  const { t } = useTranslation();
  if (!site.isTestSite) return null;
  return (
    <section
      aria-label={t('testSiteLabel')}
      className="flex h-8 items-center justify-center bg-highlight px-3 text-center text-sm font-semibold text-ink"
    >
      <p>{t('testSite')}</p>
    </section>
  );
}
