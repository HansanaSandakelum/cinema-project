import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = [
  '/',
  '/?date=soon',
  '/movies',
  '/movies/king',
  '/movies/king/tickets',
  '/movies/narnia-the-magicians-nephew',
  '/movies/nothing',
  '/hall',
  '/offers',
  '/visit',
  '/about',
  '/careers?job=projection',
  '/advertise',
  '/policies/terms',
  '/policies/privacy',
  '/policies/refunds',
  '/credits',
  '/rewards',
  '/sign-in',
  '/account/tickets',
  '/book/any/food',
  '/book/return',
  '/tickets/YC1',
  '/admin',
  '/admin/food',
  '/dev/ui',
  '/not-a-page',
];
const api = (page: Page, path: string, method = 'GET', body?: unknown) =>
  page.evaluate(
    async ([path, method, body]) => {
      const response = await fetch(`/api/v1${path}`, {
        method: method as string,
        ...(body !== undefined && { body: JSON.stringify(body) }),
      });
      const text = await response.text();
      return { status: response.status, data: text ? JSON.parse(text) : null };
    },
    [path, method, body] as const,
  );

/** Parts of the home page load only when they are near the screen. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const pause = () => new Promise((done) => setTimeout(done, 120));
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await pause();
    }
  });
  await expect(page.getByRole('link', { name: 'Plan your visit' })).toBeVisible();
}

/** The mock API starts before the first render, so a visible title means that it is ready. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('h1')).toBeVisible();
}

for (const path of pages) {
  test(`${path} has no serious accessibility problem, page error or sideways scroll`, async ({
    page,
  }) => {
    if (path === '/') test.slow();
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      const isExpected = message.text().includes('Failed to load resource');
      if (message.type() === 'error' && !isExpected) problems.push(message.text());
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [360, 640, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      if (width === 360) await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      if (path === '/' && width === 360) await scrollThrough(page);
      // The gallery shows the loading states on purpose.
      if (path !== '/dev/ui')
        await expect(page.getByRole('main').getByText('Loading', { exact: true })).toHaveCount(0);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `sideways scroll at ${width}px`).toBe(0);
      if (width === 640 || width === 768) continue;
      const { violations } = await new AxeBuilder({ page })
        .exclude('.tsqd-parent-container')
        .analyze();
      const serious = violations.filter(
        ({ impact }) => impact === 'serious' || impact === 'critical',
      );
      expect(
        serious.map(
          ({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`,
        ),
      ).toEqual([]);
    }
    expect(problems).toEqual([]);
  });
}

test('the mock API works in the browser, pays, and survives a reload', async ({ page }) => {
  await open(page, '/');
  const from = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
  const { data: showings } = await api(page, `/showtimes?from=${from}&to=${from}`);
  const id = showings.items[0].id as string;
  const { data: map } = await api(page, `/showtimes/${id}/seats`);
  const seat = map.rows[2].seats.find((one: { status: string }) => one.status === 'free').id;
  const { data: hold } = await api(page, '/holds', 'POST', { showtimeId: id, seatIds: [seat] });
  expect(hold.expiresAt).toBeTruthy();
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  expect((await api(page, `/holds/${hold.id}`)).status).toBe(200);

  await page.goto('/test-payment/YC4827');
  await expect(page.getByRole('heading', { name: 'Test payment' })).toBeVisible();
  await page.getByRole('button', { name: 'Leave pending' }).click();
  await expect(page).toHaveURL('/book/return');
});

test('the development panel forces a failure and changes the staff role', async ({ page }) => {
  // This page asks the API for nothing, so the forced failure stays for the request below.
  await open(page, '/credits');
  await page.getByRole('button', { name: 'Mock API' }).click();
  await page.getByLabel('Next request').selectOption('fail');
  await page.getByLabel('Staff role').selectOption('kitchen');
  await page.keyboard.press('Escape');
  expect((await api(page, '/halls')).status).toBe(500);
  expect((await api(page, '/halls')).status).toBe(200);
  expect((await api(page, '/admin/staff')).status).toBe(403);
});

test('motion follows the device, and the choice on the site wins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/not-a-page');
  const animation = () =>
    page.locator('h1').evaluate((title) => getComputedStyle(title).animationName);
  expect(await animation()).toBe('none');
  await page.getByLabel('Motion').selectOption('on');
  expect(await animation()).toBe('letters');
  await page.reload();
  expect(await animation()).toBe('letters');
});

test('the menu works by keyboard, and the new title takes focus', async ({ page }) => {
  await open(page, '/movies');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.getByRole('link', { name: 'The hall' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/hall');
  await expect(page.locator('h1')).toBeFocused();
  await expect(page.getByRole('link', { name: 'The hall' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});
