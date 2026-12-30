import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Keeps the test site out of search engines, in the page and in robots.txt. */
function searchEngines(blocked: boolean): Plugin {
  const robots = blocked ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nDisallow: /admin\n';
  return {
    name: 'search-engines',
    transformIndexHtml: () =>
      blocked
        ? [
            {
              tag: 'meta',
              attrs: { name: 'robots', content: 'noindex, nofollow' },
              injectTo: 'head',
            },
          ]
        : [],
    configureServer(server) {
      server.middlewares.use('/robots.txt', (_request, response) => {
        response.setHeader('Content-Type', 'text/plain');
        response.end(robots);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    // Browser tests may run beside `npm run dev`, so they keep their own prepared packages.
    ...(mode === 'test' && { cacheDir: 'node_modules/.vite-test' }),
    plugins: [react(), tailwindcss(), searchEngines(env.VITE_TEST_SITE !== 'false')],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    // Known from the start, so that opening a page for the first time does not reload it.
    optimizeDeps: {
      include: [
        '@hookform/resolvers/zod',
        '@radix-ui/react-dialog',
        'react-hook-form',
        'qrcode.react',
        'zustand',
        'zustand/middleware',
      ],
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
      restoreMocks: true,
    },
  };
});
