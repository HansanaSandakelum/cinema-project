import { expect, test, type Page } from '@playwright/test';

/** Today can be over in Colombo, so these tests look at tomorrow. */
const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(
  Date.now() + 86_400_000,
);
const strips = (page: Page) => page.getByRole('group', { name: 'Showings' }).getByRole('link');
const isOpen = (page: Page, index: number, timeout = 5000) =>
  expect(strips(page).nth(index)).toHaveAttribute('aria-current', 'true', { timeout });
/** Scrolls until the section with this link has loaded. */
const scrollTo = (page: Page, name: string) =>
  expect(async () => {
    await page.mouse.wheel(0, 500);
    await expect(page.getByRole('main').getByRole('link', { name })).toBeAttached({ timeout: 250 });
  }).toPass({ timeout: 15_000 });

test('the showings change by themselves, wait for the pointer, and can be paused', async ({
  page,
}) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`/?date=${tomorrow}`);
  await isOpen(page, 0);
  await isOpen(page, 1, 12_000);
  await page.getByRole('link', { name: 'Details' }).hover();
  await page.waitForTimeout(8000);
  await isOpen(page, 1);
  await page.getByRole('button', { name: 'Pause the slides' }).click();
  await page.mouse.move(5, 300);
  await page.waitForTimeout(8000);
  await isOpen(page, 1);
  await expect(page.getByRole('button', { name: 'Play the slides' })).toBeVisible();
});

test('without motion the showings wait for the visitor', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/?date=${tomorrow}`);
  await isOpen(page, 0);
  await page.waitForTimeout(8000);
  await isOpen(page, 0);
  await expect(page.getByRole('button', { name: 'Pause the slides' })).toBeHidden();
  await page.getByRole('button', { name: 'Next showing' }).click();
  await isOpen(page, 1);
});

test('the menu shows which part of the home page is on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const menu = page.getByRole('banner').getByRole('navigation');
  const logo = await page.getByRole('banner').getByRole('link').first().boundingBox();
  expect(logo?.x).toBeLessThan(40);
  await expect(menu.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  for (const [link, item] of [
    ['See all movies', 'Movies'],
    ['See the hall', 'The hall'],
    ['See all offers', 'Offers'],
    ['See rewards', 'Rewards'],
    ['Plan your visit', 'Visit'],
  ] as const) {
    await scrollTo(page, link);
    // The wheel can still be moving, and a part that has just loaded can push the page.
    await expect(async () => {
      await page
        .getByRole('main')
        .getByRole('link', { name: link })
        .evaluate((one) => one.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(menu.locator('[aria-current="location"]')).toHaveText(item, { timeout: 500 });
    }).toPass({ timeout: 8000 });
  }
  await menu.getByRole('link', { name: 'Offers' }).click();
  await expect(page).toHaveURL('/offers');
  await expect(menu.locator('[aria-current="page"]')).toHaveText('Offers');
});

test('the line in the menu goes to the pointer and back to the current page', async ({
  browser,
  baseURL,
}) => {
  // Some computers say that a touch screen comes first, also when a mouse is used.
  for (const hasTouch of [false, true]) {
    const page = await browser.newPage({
      baseURL: baseURL ?? '',
      viewport: { width: 1280, height: 800 },
      hasTouch,
      isMobile: hasTouch,
    });
    await page.goto('/offers');
    const menu = page.getByRole('banner').getByRole('navigation');
    const line = menu.locator('> span');
    const cut = () => line.evaluate((one) => one.style.clipPath);
    await expect(line).toHaveCSS('opacity', '1');
    const atOffers = await cut();
    await menu.getByRole('link', { name: 'Visit' }).hover();
    await expect.poll(cut).not.toBe(atOffers);
    await page.mouse.move(640, 500);
    await expect.poll(cut).toBe(atOffers);
    await page.close();
  }
});

test('arrows move the row of movies, and a poster offers to buy a ticket', async ({ page }) => {
  // Without motion the row does not glide on under the pointer.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await scrollTo(page, 'See all movies');
  const next = page.getByRole('button', { name: 'More movies' });
  const previous = page.getByRole('button', { name: 'Previous movies' });
  const king = page.getByRole('link', { name: 'King, booking options' });
  await expect(next).toBeEnabled();
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(previous).toBeEnabled();
  await expect(async () => {
    if (await next.isEnabled()) await next.click();
    await expect(next).toBeDisabled({ timeout: 800 });
  }).toPass({ timeout: 8000 });
  await expect(async () => {
    if (await previous.isEnabled()) await previous.click();
    await expect(previous).toBeDisabled({ timeout: 800 });
  }).toPass({ timeout: 8000 });
  await king.hover({ position: { x: 40, y: 40 } });
  await king.locator('..').getByRole('link', { name: 'Buy ticket' }).click();
  await expect(page).toHaveURL('/movies/king');
  await expect(page.getByRole('region', { name: 'Days and times' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('a swipe opens the next showing and changes the booking button', async ({ page }) => {
    await page.goto(`/?date=${tomorrow}`);
    await isOpen(page, 0);
    const client = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x === undefined ? [] : [{ x, y: 300 }],
      });
    await touch('touchStart', 320);
    await touch('touchMove', 200);
    await touch('touchMove', 90);
    await touch('touchEnd');
    await isOpen(page, 1);
    const time = /\d+:\d\d\s[ap]m/.exec((await strips(page).nth(1).textContent()) ?? '')?.[0];
    await expect(page.getByRole('link', { name: `Book ${time}` })).toBeVisible();
    await expect(page).toHaveURL(`/?date=${tomorrow}`);
  });
});
