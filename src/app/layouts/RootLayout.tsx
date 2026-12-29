import { useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration, type Location } from 'react-router';
import { useFocusTitle } from '../useFocusTitle';

/**
 * A page opened by its address always has the key "default". The path is added, so that it does
 * not open at the scroll position of the page that was in the tab before.
 */
const scrollKey = ({ key, pathname }: Location) =>
  key === 'default' ? `default ${pathname}` : key;

/** What every page shares: the skip link, scroll position and focus after navigation. */
export function RootLayout() {
  const { t } = useTranslation();
  useFocusTitle();
  return (
    <>
      <a
        href="#content"
        className="rounded-control fixed top-2 left-2 z-70 -translate-y-20 bg-action px-5 py-3 font-semibold text-ink focus:translate-y-0"
      >
        {t('skipToContent')}
      </a>
      <Outlet />
      <ScrollRestoration getKey={scrollKey} />
    </>
  );
}
