import { todayScreen } from '@/features/movies';

/** Loads the page and its first screen together, so that the first screen never waits twice. */
export async function homePage() {
  const [{ HomePage }, { Component: Today }] = await Promise.all([
    import('./HomePage'),
    todayScreen(),
  ]);
  return { Component: () => <HomePage firstScreen={<Today />} /> };
}
