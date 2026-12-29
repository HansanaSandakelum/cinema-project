import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(
  Date.now() + 86_400_000,
);

/** The first sample member has 640 points. */
async function signIn(page: Page) {
  await expect(page).toHaveURL('/sign-in');
  await page.getByLabel('Mobile number').fill('077 000 0001');
  await page.getByRole('button', { name: 'Text me a code' }).click();
  const code = page.getByLabel('6-digit code');
  await expect(code).toBeFocused();
  await code.fill('123456');
  await code.press('Enter');
}

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['phone', 390, 844],
] as const) {
  test(`${name}: a member signs in while paying, and is told when the cinema cancels`, async ({
    page,
  }) => {
    test.slow();
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    await page.setViewportSize({ width, height });
    const next = page
      .getByRole('button', { name: /^(Continue|Skip|Pay Rs)/ })
      .filter({ visible: true });

    await page.goto(`/?date=${tomorrow}`);
    await page
      .getByRole('link', { name: /^Book \d/ })
      .first()
      .click();
    const ask = page.getByRole('dialog', { name: 'How many tickets?' });
    await ask.getByRole('button', { name: 'Add one ticket' }).click();
    await ask.getByRole('button', { name: 'Choose seats' }).click();
    await expect(page.locator('[data-seat][aria-pressed="true"]')).toHaveCount(2);
    const showtime = /book\/([^/]+)/.exec(page.url())?.[1] ?? '';
    await next.click();
    await expect(page).toHaveURL(/\/food$/);
    await next.click();
    await expect(page.getByRole('heading', { name: 'Who’s coming?' })).toBeVisible();
    const payment = page.url();
    await expect(page.getByLabel('Points to use')).toHaveCount(0);

    await page.getByRole('link', { name: 'Sign in' }).click();
    await signIn(page);
    // Back at the same step, with the same seats and the details of the member.
    await expect(page).toHaveURL(payment);
    await expect(page.getByLabel('Full name')).toHaveValue('Nadeesha P.');
    const before = (await next.textContent()) ?? '';
    await page.getByLabel('Points to use').fill('200');
    await page.getByLabel('Points to use').press('Enter');
    await expect(next).not.toHaveText(before);
    await expect(next).toHaveText(/^Pay Rs/);
    await page.getByRole('checkbox', { name: /I agree/ }).check();
    await next.click();
    await page.getByRole('button', { name: 'Pay', exact: true }).click();
    await expect(page.getByRole('heading', { name: /^See you at/ })).toBeVisible();

    const points = async () => {
      await page.goto('/account/points');
      await expect(page.getByText(/^points, worth/)).toBeVisible();
      const text = await page.getByText(/^points, worth/).textContent();
      return Number(text?.replace(/\D/g, ''));
    };
    const after = await points();
    expect(after).toBeLessThan(640);
    await expect(page.getByText('−200', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Past visits' }).click();
    const visit = page.getByRole('region', { name: 'Your next visit' });
    await expect(visit.getByText(/Tomorrow, /).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /cancel/i })).toHaveCount(0);

    // The staff removes the showing.
    const status = await page.evaluate(
      async (id) => (await fetch(`/api/v1/admin/showtimes/${id}`, { method: 'DELETE' })).status,
      showtime,
    );
    expect(status).toBe(200);
    await page.goto('/account/tickets');
    await page.getByRole('link', { name: /Rs\s[\d,]+ was paid back$/ }).click();
    await expect(page.getByRole('heading', { name: 'This booking was refunded' })).toBeVisible();
    await expect(page.getByText(/was paid back, the same way you paid/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'See other times' })).toBeVisible();
    expect(await points()).toBe(640);
    expect(problems).toEqual([]);
  });
}

test('the account has no accessibility problem or sideways scroll, and signs out', async ({
  page,
}) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/account/tickets');
  await expect(page).toHaveURL('/sign-in');
  await signIn(page);
  await expect(page).toHaveURL('/account/tickets');
  for (const tab of ['tickets', 'points', 'details']) {
    await page.goto(`/account/${tab}`);
    for (const width of [360, 640, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByRole('navigation', { name: 'Account' })).toBeVisible();
      await expect(page.getByRole('main').getByText('Loading', { exact: true })).toHaveCount(0);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${tab}: sideways scroll at ${width}px`).toBe(0);
      if (width !== 360 && width !== 1440) continue;
      const { violations } = await new AxeBuilder({ page })
        .exclude('.tsqd-parent-container')
        .analyze();
      const serious = violations.filter(({ impact }) => /serious|critical/.test(impact ?? ''));
      expect(serious.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target)}`)).toEqual(
        [],
      );
    }
  }
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/');
  await page.goBack();
  await expect(page).toHaveURL('/sign-in');
});

test('the number and the code never reach the address or the storage', async ({ page }) => {
  const addresses: string[] = [];
  page.on('request', (request) => addresses.push(request.url()));
  await page.goto('/sign-in');
  await page.getByLabel('Mobile number').fill('077 111 2223');
  await page.getByRole('button', { name: 'Text me a code' }).click();
  await page.getByLabel('6-digit code').fill('123456');
  await page.getByLabel('6-digit code').press('Enter');
  await expect(page).toHaveURL('/account/details');
  expect(addresses.filter((url) => url.includes('1112223') || url.includes('123456'))).toEqual([]);
  // The mock database is the server here, so its own copy does not count.
  const kept = await page.evaluate(() =>
    [localStorage, sessionStorage].flatMap((store) =>
      Object.entries(store).filter(([key]) => !key.startsWith('mock')),
    ),
  );
  expect(JSON.stringify(kept)).not.toContain('1112223');
});
