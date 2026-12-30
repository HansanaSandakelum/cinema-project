import { expect, test, type Page } from '@playwright/test';

const meta = (page: Page, name: string) =>
  page.locator(`meta[name="${name}"], meta[property="${name}"]`);

test('every public page has its own name, description and picture', async ({ page }) => {
  const paths = [
    '/',
    '/movies',
    '/movies/king',
    '/movies/king/tickets',
    '/hall',
    '/offers',
    '/rewards',
    '/visit',
    '/about',
    '/careers',
    '/advertise',
    '/policies/terms',
    '/policies/privacy',
    '/policies/refunds',
    '/credits',
    '/sign-in',
  ];
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute(
      'href',
      new URL(path, page.url()).href,
    );
    for (const name of ['description', 'og:title', 'og:description', 'og:image'])
      await expect(meta(page, name), `${name} of ${path}`).toHaveCount(1);
    titles.add(await page.title());
    descriptions.add((await meta(page, 'description').getAttribute('content')) ?? '');
    const picture = (await meta(page, 'og:image').getAttribute('content')) ?? '';
    const answer = await page.request.get(picture);
    expect(answer.headers()['content-type'], `picture of ${path}`).toMatch(/^image\//);
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

test('a movie page tells search engines about its showings', async ({ page }) => {
  await page.goto('/movies/king');
  const script = page.locator('script[type="application/ld+json"]');
  await expect.poll(() => script.textContent()).toContain('ScreeningEvent');
  const facts = JSON.parse((await script.textContent()) ?? '')['@graph'];
  expect(facts[0]).toMatchObject({ '@type': 'Movie', name: 'King', duration: 'PT197M' });
  const onSale = facts.find((one: { offers?: { availability: string } }) =>
    one.offers?.availability.endsWith('InStock'),
  );
  expect(Date.parse(onSale.startDate)).toBeGreaterThan(Date.now());
  // The address in the facts opens that showing.
  await page.goto(onSale.offers.url);
  await expect(page.getByRole('dialog', { name: 'How many tickets?' })).toBeVisible();
  await expect(meta(page, 'robots').last()).toHaveAttribute('content', 'noindex');
});

const tmdb = (name: string) => `https://image.tmdb.org/t/p/w500/${name}.jpg`;
const loaded = [
  { title: 'First Loaded Movie', slug: 'first-loaded', posterUrl: tmdb('works') },
  { title: 'Second Loaded Movie', slug: 'second-loaded', posterUrl: tmdb('broken') },
].map((movie) => ({
  ...movie,
  id: `tmdb-${movie.slug}`,
  synopsis: 'A movie for this test.',
  genres: ['Drama'],
  language: 'English',
  subtitles: [],
  durationMin: 100,
  releaseDate: '2026-01-01',
  originCountry: 'US',
  status: 'showing',
  cast: [],
  featured: true,
}));

/** Starts the site as if `movies:sync` had written this file, without touching the disk. */
async function withMoviesFile(page: Page, file: unknown) {
  await page.route('**/src/mocks/fixtures/movies.ts*', async (route) => {
    const response = await route.fetch();
    const code = await response.text();
    const files = file === undefined ? '{}' : JSON.stringify({ file });
    const changed = code
      .replace(/(const generated = )[\s\S]*?;\n/, `$1${files};\n`)
      .replace('import.meta.env.MODE', '"development"');
    expect(changed).toContain(`const generated = ${files};`);
    expect(changed).toContain('"development" ===');
    await route.fulfill({ response, body: changed });
  });
}

test('the site shows the loaded movies, and a broken poster shows the title', async ({ page }) => {
  await page.route('https://image.tmdb.org/**', (route) =>
    route.request().url().includes('broken')
      ? route.abort()
      : route.fulfill({ path: 'src/mocks/posters/king.jpg' }),
  );
  await withMoviesFile(page, loaded);
  await page.goto('/movies');
  const card = (title: string) => page.getByRole('link', { name: title });
  await expect(card('First Loaded Movie').locator('img').first()).toBeVisible();
  await expect(card('Second Loaded Movie')).toHaveText('Second Loaded Movie');
  await expect(card('Second Loaded Movie').locator('img')).toHaveCount(0);
  await expect(page.getByText('Avengers: Doomsday')).toHaveCount(0);

  await page.goto('/movies/second-loaded');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Second Loaded Movie');
  await page.getByRole('main').getByRole('link', { name: /pm|am/ }).first().click();
  await expect(page.getByRole('dialog', { name: 'How many tickets?' })).toBeVisible();
});

test('without the file, or with a broken one, the supplied movies are shown', async ({ page }) => {
  for (const file of [undefined, [{ title: 'Half a movie' }]]) {
    await page.unrouteAll();
    await withMoviesFile(page, file);
    await page.goto('/movies/king');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('King');
  }
});
