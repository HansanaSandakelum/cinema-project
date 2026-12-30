import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const dayFromNow = (days: number) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(
    Date.now() + days * 86_400_000,
  );
const longDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(',', '');

async function becomes(page: Page, role: string) {
  await page.getByRole('button', { name: 'Mock API' }).click();
  await page.getByLabel(/staff/i).selectOption({ label: role });
  await page.keyboard.press('Escape');
}

const areas = [
  ['/admin', ''],
  ['/admin/schedule', '?open=new'],
  ['/admin/movies', '?open=mov-king'],
  ['/admin/bookings', '?open=YC4827'],
  ['/admin/food', '?open=caramel-popcorn'],
  ['/admin/offers', '?open=student-tuesday'],
  ['/admin/members', '?open=mem-1'],
  ['/admin/staff', '?open=staff-2'],
] as const;

test('staff add a showing, meet a clash, fix it, and see it on the public site', async ({
  page,
}) => {
  const day = dayFromNow(2);
  await page.goto('/admin/schedule');
  await page.getByRole('button', { name: `Add a showing on ${longDate(day)}` }).click();
  const form = page.getByRole('form', { name: 'New showing' });
  await form.getByLabel('Movie').selectOption({ label: 'Eka Gei Sokari' });
  await form.getByLabel('Starts').fill('09:30');
  await expect(form.getByText(/^Overlaps .+ at 9:30/).first()).toBeVisible();
  await form.getByRole('button', { name: 'Add a showing' }).click();
  await expect(form.getByLabel('Starts')).toBeFocused();

  await form.getByLabel('Starts').fill('06:15');
  await expect(form.getByText(/^Overlaps/)).toHaveCount(0);
  await form.getByRole('button', { name: 'Add a showing' }).click();
  await expect(page.getByText(/^Showing saved/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Eka Gei Sokari 6:15\sam to 8:05\sam, .+, 0 of 112/ }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Your Cinema, home' }).click();
  await page.goto(`/?date=${day}`);
  await page
    .getByRole('link', { name: /Eka Gei Sokari/ })
    .first()
    .click();
  await expect(page.getByText(/6:15\sam/).first()).toBeVisible();
});

for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['phone', 390, 844],
] as const) {
  test(`${name}: staff check in a booking by its reference, and only once`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/admin');
    await page.getByRole('link', { name: 'Check in a ticket' }).click();
    const scan = page.getByRole('dialog', { name: 'Scan a ticket' });
    await scan.getByLabel(/^Reference/).fill('yc 4827');
    await page.keyboard.press('Enter');
    const booking = page.getByRole('region', { name: 'Booking YC4827' });
    await booking.getByRole('button', { name: 'Check in 2 people' }).click();
    await expect(booking.getByText(/cannot be used again/)).toBeVisible();
    await expect(booking.getByRole('button', { name: /^Check in/ })).toHaveCount(0);
  });
}

test('a QR code in front of the camera opens its booking', async ({ page }) => {
  // The computer has no camera and no reader, so both are played here.
  await page.addInitScript(() => {
    const canvas = document.createElement('canvas');
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: () => {
          canvas.getContext('2d')?.fillRect(0, 0, 9, 9);
          return Promise.resolve(canvas.captureStream(5));
        },
      },
    });
    Object.assign(window, {
      BarcodeDetector: class {
        detect = () => Promise.resolve([{ rawValue: 'TEST:YC4826:abcd1234' }]);
      },
    });
  });
  await page.goto('/admin/bookings?scan=1');
  await expect(page.getByRole('region', { name: 'Booking YC4826' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('box office sees only its own parts, and a guest sees none', async ({ page }) => {
  await page.goto('/admin/food');
  await expect(page.getByRole('heading', { level: 1, name: 'Food and prices' })).toBeVisible();
  await becomes(page, 'Box office');
  await expect(page.getByRole('heading', { name: 'Not part of your role' })).toBeVisible();
  const menu = page.getByRole('navigation', { name: 'Admin' });
  await expect(menu.getByRole('link')).toHaveText(['Your Cinema', 'Today', 'Bookings']);
  await becomes(page, 'Not signed in');
  await expect(page.getByRole('heading', { name: 'For staff only' })).toBeVisible();
  await expect(menu.getByRole('link')).toHaveCount(1);
});

test('unsaved changes stay when somebody goes back by mistake', async ({ page }) => {
  await page.goto('/admin/offers');
  await page.getByRole('link', { name: 'Food and prices' }).click();
  await page.getByRole('button', { name: 'Edit Hot dog' }).click();
  await expect(page.getByRole('heading', { name: 'Hot dog' })).toBeFocused();
  await page.getByLabel('Price, Rs').fill('990');
  await page.goBack();
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByLabel('Price, Rs')).toHaveValue('990');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Leave without saving' }).click();
  await expect(page.getByRole('button', { name: 'Edit Hot dog' })).toBeFocused();
});

for (const [path, item] of areas) {
  test(`${path}: no accessibility problems, and no sideways scroll`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path + item);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('main').getByRole('status', { name: /Loading/ })).toHaveCount(0);
    await expect(page.getByRole('main').getByText('Loading', { exact: true })).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page })
      .exclude('.tsqd-parent-container')
      .analyze();
    const serious = violations.filter(
      ({ impact }) => impact === 'serious' || impact === 'critical',
    );
    expect(serious.map(({ id, nodes }) => `${id}: ${nodes[0]?.target.join(' ')}`)).toEqual([]);
    for (const width of [1920, 1440, 1024, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 844 });
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `${width}px`).toBe(0);
    }
  });
}
