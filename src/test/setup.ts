import '@testing-library/jest-dom/vitest';
import '@/shared/i18n/setup';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom has no media queries. Tests see a wide screen.
window.matchMedia ??= (media) =>
  Object.assign(new EventTarget(), {
    matches: false,
    media,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  });

/** In tests, a section is near the screen only after `scrollToSections` in renderPage.tsx. */
window.IntersectionObserver ??= class {
  root = null;
  rootMargin = '';
  scrollMargin = '';
  thresholds = [];
  constructor(private callback: IntersectionObserverCallback) {
    window.addEventListener('scroll', this.arrive);
  }
  private arrive = () =>
    this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this);
  observe = () => undefined;
  unobserve = () => undefined;
  takeRecords = () => [];
  disconnect = () => window.removeEventListener('scroll', this.arrive);
};

// jsdom has no layout, so nothing ever changes size.
window.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
};

afterEach(cleanup);
