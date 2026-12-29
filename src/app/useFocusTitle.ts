import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/** After navigation, moves focus to the page title, so that screen readers say where you are. */
export function useFocusTitle() {
  const { pathname, state } = useLocation();
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    // The search button in the menu puts the cursor in the search field instead.
    if ((state as { focusSearch?: boolean } | null)?.focusSearch) return;
    const title = document.querySelector<HTMLElement>('h1[tabindex="-1"]');
    title?.focus({ preventScroll: true });
  }, [pathname, state]);
}
