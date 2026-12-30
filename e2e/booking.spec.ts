import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** The first showing of tomorrow is always on sale, whatever the time is in Colombo. */
const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(
  Date.now() + 86_400_000,
);
const bar = (page: Page) =>
  (page.viewportSize()?.width ?? 0) < 640
    ? page.getByRole('navigation', { name: 'Booking', exact: true })
    : page.getByRole('banner');
/** On a wide screen the next button is in the order. Otherwise it is in the bar. */
const next = (page: Page, name = /^(Continue|Skip food)/) =>
  page.getByRole('button', { name }).filter({ visible: true });
const chosen = (page: Page) => page.locator('[data-seat][aria-pressed="true"]');
/** Opens the order where it has no place beside the step. */
async function order(page: Page) {
  if ((page.viewportSize()?.width ?? 0) >= 1040) {
    return page.getByRole('complementary', { name: 'Your order' });
  }
  await bar(page)
    .getByRole('button', { name: /See your order/ })
    .click();
  return page.getByRole('dialog', { name: 'Your order' });
}

async function openSeats(page: Page) {
  await page.goto(`/?date=${tomorrow}`);
  await page
    .getByRole('link', { name: /^Book \d/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/book\/[^/]+\/seats$/);
}
async function pickTwo(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'How many tickets?' });
  await dialog.getByRole('button', { name: 'Add one ticket' }).click();
  await dialog.getByRole('button', { name: 'Choose seats' }).click();
  await expect(page.getByText(/best seats together/i)).toBeVisible();
  await expect(chosen(page)).toHaveCount(2);
  return chosen(page).evaluateAll((seats) =>
    seats.map((seat) => (seat as HTMLElement).dataset.seat ?? ''),
  );
}
async function toPayment(page: Page) {
  await openSeats(page);
  const seats = await pickTwo(page);
  await next(page).click();
  await expect(page.getByText(/^Your seats are held until/)).toBeVisible();
  await page.getByRole('button', { name: 'Add one Salted popcorn' }).click();
  await next(page).click();
  await expect(page.getByRole('heading', { name: 'Who’s coming?' })).toBeVisible();
  return seats;
}
async function fillAndPay(page: Page) {
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Mobile number').fill('077 123 4567');
  await page.getByLabel('Email for your tickets').fill('person@example.com');
  await page.getByRole('checkbox', { name: /I agree/ }).check();
  await next(page, /^Pay Rs/).click();
  await expect(page.getByRole('heading', { name: 'Test payment' })).toBeVisible();
}
async function force(page: Page, result: string) {
  await page.getByRole('button', { name: 'Mock API' }).click();
  await page.getByLabel('Next request').selectOption(result);
  await page.keyboard.press('Escape');
}
const saved = (page: Page) => page.evaluate(() => sessionStorage.getItem('booking') ?? '');

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['phone', 390, 844],
] as const) {
  test(`${name}: a guest books two seats with food, pays, and sees the ticket`, async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await page.setViewportSize({ width, height });
    const seats = await toPayment(page);
    await expect(await order(page)).toContainText('1 × Salted popcorn');
    await page.keyboard.press('Escape');
    await expect(
      page
        .getByText(/^All sales are final/)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    await fillAndPay(page);
    const text = await saved(page);
    expect(text).not.toMatch(/Test Person|7123|example\.com/);

    await page.getByRole('button', { name: 'Pay', exact: true }).click();
    await expect(page).toHaveURL(/\/tickets\/YC\d+$/);
    expect(page.url()).not.toContain('?');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^See you at \d+:\d\d\.\s?$/);
    await expect(page.getByText(`Seats ${seats.join(' and ')}`)).toBeVisible();
    await expect(page.getByRole('img', { name: /^Ticket code YC/ })).toBeVisible();

    const picture = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download' }).click();
    expect((await picture).suggestedFilename()).toMatch(/^ticket-YC\d+\.png$/);
    const calendar = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Add to calendar' }).click();
    expect((await calendar).suggestedFilename()).toMatch(/^YC\d+\.ics$/);
    await page.reload();
    await expect(page.getByRole('img', { name: /^Ticket code YC/ })).toBeVisible();
    expect(problems).toEqual([]);
  });
}

test('a chosen seat is taken by someone else', async ({ page }) => {
  await openSeats(page);
  const [kept, lost] = await pickTwo(page);
  await force(page, 'seatTaken');
  await next(page).click();
  await expect(
    page.getByText(
      `Someone just took ${lost}. Pick another seat to carry on. ${kept} is still yours.`,
    ),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/seats$/);
  await expect(page.locator(`[data-seat="${lost}"]`)).toHaveAccessibleName(/taken$/);
  await next(page).click();
  await expect(page).toHaveURL(/\/food$/);
});

test('the hold expires during payment, and the food choices stay', async ({ page }) => {
  await toPayment(page);
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Mobile number').fill('0771234567');
  await page.getByLabel('Email for your tickets').fill('person@example.com');
  await page.getByRole('checkbox', { name: /I agree/ }).check();
  // The price must be there first, or its request would meet the ended hold instead.
  await expect(next(page, /^Pay Rs/)).toBeEnabled();
  await force(page, 'expireHold');
  await next(page, /^Pay Rs/).click();
  await expect(page.getByRole('heading', { name: 'Your seats are no longer held' })).toBeFocused();
  await page.getByRole('button', { name: 'Pick seats again' }).click();
  await expect(page).toHaveURL(/\/seats$/);
  await next(page).click();
  await expect(page.getByRole('group', { name: 'Salted popcorn' }).getByRole('status')).toHaveText(
    '1',
  );
});

test('a payment fails and is tried again', async ({ page }) => {
  await toPayment(page);
  await fillAndPay(page);
  await page.getByRole('button', { name: 'Fail' }).click();
  await expect(page.getByRole('heading', { name: 'The payment did not go through' })).toBeVisible();
  await expect(page.getByText(/^Your seats are held until/)).toBeVisible();
  await page.getByRole('link', { name: 'Try again' }).click();
  await fillAndPay(page);
  await page.getByRole('button', { name: 'Pay', exact: true }).click();
  await expect(page).toHaveURL(/\/tickets\/YC\d+$/);
});

test('a payment that stays pending says so and shows the reference', async ({ page }) => {
  // Before the first page: changing the clock of a running page can lose its timers.
  await page.clock.install();
  await toPayment(page);
  await fillAndPay(page);
  await page.getByRole('button', { name: 'Leave pending' }).click();
  await expect(page).toHaveURL('/book/return');
  await expect(page.getByRole('heading', { name: 'Checking your payment' })).toBeVisible({
    timeout: 10_000,
  });
  await page.clock.fastForward(61_000);
  await expect(page.getByText(/^Your reference is YC\d+\.$/)).toBeVisible();
});

test('later steps need a hold, and a ticket needs its owner', async ({ page }) => {
  await openSeats(page);
  const seats = page.url();
  for (const step of ['food', 'payment']) {
    await page.goto(seats.replace('seats', step));
    await expect(page).toHaveURL(seats);
  }
  await page.goto('/tickets/YC4828');
  await expect(page.getByText(/^Open the ticket in your email/)).toBeVisible();
  await page.goto('/book/return?reference=YC4828&status=paid');
  await expect(page.getByText(/We cannot tell which booking/)).toBeVisible();
  await page.goto('/book/nothing/seats');
  await expect(page.getByRole('heading', { name: 'This showing is not on sale' })).toBeVisible();
});

test('the seat map works with the keyboard alone', async ({ page }) => {
  await openSeats(page);
  await pickTwo(page);
  await page.locator('[data-seat][tabindex="0"]').focus();
  const at = () => page.evaluate(() => (document.activeElement as HTMLElement).dataset.seat);
  const first = await at();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  expect(await at()).not.toBe(first);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowLeft');
  expect(await at()).toBe(first);
  await expect(page.locator('[data-seat][tabindex="0"]')).toHaveCount(1);
});

test('every step passes the accessibility checks and never scrolls sideways', async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const check = async (step: string) => {
    for (const width of [360, 640, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('h1')).toHaveCount(1);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${step}: sideways scroll at ${width}px`).toBe(0);
      if (width === 640 || width === 1920) continue;
      const { violations } = await new AxeBuilder({ page })
        .exclude('.tsqd-parent-container')
        .analyze();
      const serious = violations.filter(({ impact }) => /serious|critical/.test(impact ?? ''));
      expect(serious.map(({ id, nodes }) => `${step} ${width}: ${id}: ${nodes[0]?.html}`)).toEqual(
        [],
      );
    }
  };
  await page.goto('/movies/king/tickets');
  await expect(page.getByRole('list', { name: 'Times' })).toBeVisible();
  await check('times');
  await openSeats(page);
  await expect(page.getByRole('dialog', { name: 'How many tickets?' })).toBeVisible();
  await pickTwo(page);
  await check('seats');
  await next(page).click();
  await page.getByRole('button', { name: 'Add one Salted popcorn' }).click();
  await check('food');
  await next(page).click();
  await expect(await order(page)).toContainText('Salted popcorn');
  await check('payment');
  await fillAndPay(page);
  await page.getByRole('button', { name: 'Pay', exact: true }).click();
  await expect(page.getByRole('img', { name: /^Ticket code YC/ })).toBeVisible();
  await check('ticket');
});

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['phone', 390, 844],
] as const) {
  test(`${name}: from the movie to the food, then another time with the same food`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/movies/king');
    await page.getByRole('link', { name: 'Buy tickets' }).filter({ visible: true }).click();
    await expect(page).toHaveURL('/movies/king/tickets');
    await expect(page.locator('h1')).toBeFocused();
    const times = page.getByRole('list', { name: 'Times' });
    await times.getByRole('link').first().click();
    await expect(page).toHaveURL(/\/seats$/);
    const first = page.url();
    const seats = await pickTwo(page);
    await next(page).click();
    await page.getByRole('button', { name: 'Add one Salted popcorn' }).click();

    await (await order(page)).getByRole('link', { name: 'Change, Time' }).click();
    await expect(page.getByText(/^You keep your food/)).toBeVisible();
    await expect(times.getByText('Your time now')).toBeVisible();
    const days = page.getByRole('group', { name: 'Day' }).getByRole('button');
    for (let day = 0; day < 7; day++) {
      await days.nth(day).click();
      if (await times.getByRole('link').filter({ hasNotText: 'Your time now' }).count()) break;
    }
    await times.getByRole('link').filter({ hasNotText: 'Your time now' }).first().click();
    await expect(page).toHaveURL(/\/seats$/);
    expect(page.url()).not.toBe(first);
    await expect(chosen(page)).toHaveCount(2);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await next(page).click();
    await expect(
      page.getByRole('group', { name: 'Salted popcorn' }).getByRole('status'),
    ).toHaveText('1');

    // The seats of the first time are free for everybody again.
    await page.goto(first);
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    for (const seat of seats) {
      await expect(page.locator(`[data-seat="${seat}"]`)).not.toHaveAccessibleName(/taken$/);
    }
  });
}
