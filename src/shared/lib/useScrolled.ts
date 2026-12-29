import { useSyncExternalStore } from 'react';

const listen = (listener: () => void) => {
  window.addEventListener('scroll', listener, { passive: true });
  return () => window.removeEventListener('scroll', listener);
};

/** True once the page has moved this far from its top. */
export const useScrolled = (far = 24): boolean =>
  useSyncExternalStore(listen, () => window.scrollY > far);
