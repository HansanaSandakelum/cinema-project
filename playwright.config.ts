import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 3,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5174',
    // The Chrome that is already on the computer. Set PW_CHANNEL="" to use Playwright's own.
    channel: process.env.PW_CHANNEL ?? 'chrome',
    timezoneId: 'America/New_York', // Proves that times are Colombo times, not the visitor's.
  },
  webServer: {
    // Test mode shows the supplied movies, whatever `movies:sync` left on this computer.
    command: 'npx vite --mode test --port 5174 --strictPort',
    env: { VITE_API_URL: '', VITE_USE_MOCKS: 'true', VITE_TEST_SITE: 'true' },
    url: 'http://localhost:5174',
    reuseExistingServer: true,
  },
});
