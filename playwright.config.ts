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
    command: 'npx vite --port 5174 --strictPort',
    url: 'http://localhost:5174',
    reuseExistingServer: true,
  },
});
