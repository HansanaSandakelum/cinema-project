import * as z from 'zod';

const flag = z
  .enum(['true', 'false'])
  .default('true')
  .transform((value) => value === 'true');

const envSchema = z.object({
  VITE_API_URL: z.union([z.literal(''), z.url()]).default(''),
  VITE_USE_MOCKS: flag,
  VITE_TEST_SITE: flag,
});

const parsed = envSchema.parse(import.meta.env);

export const env = {
  /** Backend address without a trailing slash. Empty means the address of the site itself. */
  apiUrl: parsed.VITE_API_URL.replace(/\/$/, ''),
  useMocks: parsed.VITE_USE_MOCKS,
  testSite: parsed.VITE_TEST_SITE,
  isDev: import.meta.env.DEV,
} as const;
