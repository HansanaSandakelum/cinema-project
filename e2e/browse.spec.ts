import { expect, test } from '@playwright/test';

/** Today can be over in Colombo, so these tests look at tomorrow. */
const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(
  Date.now() + 86_400_000,
);

test('a strip opens its movie with that time chosen, and back returns to the same day', async ({
  page,
}) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`/?date=${tomorrow}`);
  const strips = page.getByRole('group', { name: 'Showings' }).getByRole('link');
  const strip = strips.nth(1);
  await strip.hover();
  await expect(strip).toHaveAttribute('aria-current', 'true');
  const [title, time] = ((await strip.getAttribute('aria-label')) ?? '').split(', ');
  await strip.click();
  await expect(page).toHaveURL(/\/movies\/[\w-]+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title ?? '');
  await expect(
    page.getByRole('region', { name: 'Days and times' }).getByRole('link', { name: time }).first(),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title ?? '');
  await page.getByRole('link', { name: 'Close' }).click();
  await expect(page).toHaveURL(`/?date=${tomorrow}`);
  expect(problems).toEqual([]);
});

test('the home page shows the other pages in order, and back returns to the same place', async ({
  page,
}) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  const loaded: string[] = [];
  page.on('request', (request) => loaded.push(request.url()));
  await page.goto('/');
  await expect(page.getByRole('group', { name: 'Showings' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  const sectionFile = /(Hall|Offers|Rewards|Visit)Section/;
  expect(loaded.filter((url) => sectionFile.test(url))).toEqual([]);

  const tops: number[] = [];
  for (const [name, to] of [
    ['See all movies', '/movies'],
    ['See the hall', '/hall'],
    ['See all offers', '/offers'],
    ['See rewards', '/rewards'],
    ['Plan your visit', '/visit'],
  ] as const) {
    const link = page.getByRole('link', { name });
    await expect(async () => {
      await page.mouse.wheel(0, 500);
      await expect(link).toBeInViewport({ timeout: 150 });
    }).toPass({ timeout: 15_000 });
    // A click scrolls to a link that is partly outside or under the bar, which would change the place.
    await link.evaluate((one) => one.scrollIntoView({ block: 'center', behavior: 'instant' }));
    // Wait until the page has stopped.
    let last = -1;
    await expect
      .poll(async () => {
        const before = last;
        last = await page.evaluate(() => window.scrollY);
        return last === before;
      })
      .toBe(true);
    tops.push(await link.evaluate((one) => one.getBoundingClientRect().top + window.scrollY));
    await link.click();
    await expect(page).toHaveURL(to);
    await expect(page.locator('h1')).toBeVisible();
    await page.goBack();
    await expect(link).toBeVisible();
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - last))
      .toBeLessThan(5);
  }
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
  expect(problems).toEqual([]);
});

test('a page opened by its address starts at the top', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('group', { name: 'Showings' })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  await page.goto('/hall');
  await expect(page.getByRole('button', { name: 'Premium' })).toBeAttached();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('a movie opens from its strip and from its poster further down', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (/view-transition/i.test(message.text())) problems.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`/?date=${tomorrow}`);
  const strip = page.getByRole('group', { name: 'Showings' }).getByRole('link').first();
  const title = ((await strip.getAttribute('aria-label')) ?? '').split(', ')[0] ?? '';
  const card = page.getByRole('link', { name: `${title}, booking options` });
  await page.getByRole('main').hover();
  await page.mouse.wheel(0, 500);
  await expect(card).toBeAttached();
  for (const poster of [strip, card]) {
    // The times come up over the lower part of a poster, so click near its top.
    await poster.click({ position: { x: 40, y: 40 } });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await page.goBack();
    await expect(strip).toBeAttached();
    await expect(card).toBeAttached();
  }
  expect(problems).toEqual([]);
});

test('every time on a poster opens its own showing', async ({ page }) => {
  await page.goto('/movies');
  await page.getByRole('link', { name: 'Jumanji: Open World, booking options' }).hover();
  const time = page.getByRole('link', { name: /^Book Jumanji/ }).first();
  const address = await time.getAttribute('href');
  await time.click();
  await expect(page).toHaveURL(address ?? '');
});

test('posters are five, three and two across', async ({ page }) => {
  for (const [width, across] of [
    [1440, 5],
    [1000, 5],
    [900, 3],
    [390, 2],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 1440) await page.goto('/movies');
    const cards = page.getByRole('link', { name: /booking options$/ });
    await expect(cards.first()).toBeVisible();
    const box = await cards.first().boundingBox();
    const side = width < 640 ? 18 : 36;
    const gap = width < 760 ? 12 : 20;
    const wanted = (width - 2 * side - gap * (across - 1)) / across;
    // A scroll bar can take up to 17px of the page.
    expect(Math.abs((box?.width ?? 0) - wanted), `at ${width}px`).toBeLessThan(6);
  }
});

test('search in the menu puts the cursor in the search field', async ({ page }) => {
  await page.goto('/hall');
  await page.getByRole('link', { name: 'Search movies' }).click();
  const search = page.getByRole('searchbox', { name: 'Search movies' });
  await expect(search).toBeFocused();
  await search.pressSequentially('narnia');
  await expect(page).toHaveURL('/movies?q=narnia');
  await expect(page.getByRole('link', { name: /booking options$/ })).toHaveCount(1);
});

test('one failed request is tried again without the visitor noticing', async ({ page }) => {
  await page.goto('/credits');
  await page.getByRole('button', { name: 'Mock API' }).click();
  await page.getByLabel('Next request').selectOption('fail');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Offers' }).click();
  await expect(page.getByRole('button', { name: 'Weekday mornings' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the first tap selects a showing and the second opens the movie', async ({ page }) => {
    await page.goto(`/?date=${tomorrow}`);
    const strip = page.getByRole('group', { name: 'Showings' }).getByRole('link').nth(1);
    const time = /\d+:\d\d\s[ap]m/.exec((await strip.textContent()) ?? '')?.[0] ?? '';
    await strip.tap();
    await expect(strip).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('link', { name: `Book ${time}` })).toBeVisible();
    await expect(page).toHaveURL(`/?date=${tomorrow}`);
    await strip.tap();
    await expect(page).toHaveURL(/\/movies\//);
  });

  test('the first tap on a poster shows its times', async ({ page }) => {
    await page.goto('/movies');
    const card = page.getByRole('link', { name: 'Jumanji: Open World, booking options' });
    await card.tap();
    await expect(page.getByRole('link', { name: /^Book Jumanji/ }).first()).toBeVisible();
    await expect(page).toHaveURL('/movies');
  });
});
