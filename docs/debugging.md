# Debugging

## Where to look first

1. **The error screen** shows a reference. It is the `X-Request-Id` of the failed request. Find it in
   the server log, or in the Network tab.
2. **The console.** Every line starts with its area: `[api]`, `[booking]`, `[route]`, `[app]`,
   `[mocks]`. A failed request is one `[api]` line with its status, code and reference.
3. **React Query Devtools**, the round button at the bottom left, wide screens only. It shows every
   answer the page has, and how old it is.
4. **Redux DevTools**, a browser extension, shows each step of the booking store by name.

Points 3 and 4, and `debug` lines, exist in development only.

## The development panel

The "Mock API" button is at the bottom of every page while you run `npm run dev` with the mock API.

| Field            | What it does                                                            |
| ---------------- | ----------------------------------------------------------------------- |
| Next request     | Slow, Fails, Seat taken, or Hold expires. It works once, then is normal |
| Signed-in member | Signs in as a sample member, without a code                             |
| Staff role       | Shows staff admin as that role                                          |
| Motion           | The same choice as in the footer                                        |
| Reset mock data  | Starts with new data                                                    |

The button shows what is waiting. "Seat taken" waits for the next hold or booking, not for just any
request. One failed read is tried again by itself, so "Fails" can pass without a visible error.

## Common problems

| What you see                                      | Where to look                                                                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `[api]` line "answer does not match the contract" | The line names the wrong fields. Compare with `docs/api-contract.md`                                                              |
| "We cannot reach the cinema"                      | The backend is not running, `VITE_API_URL` is wrong, or its CORS rules do not allow this site with credentials                    |
| Always signed out with a real backend             | The cookie is not sent. It needs `Secure`, a matching `SameSite`, and CORS with credentials                                       |
| The mock API does not answer                      | Clear site data, so that the old service worker goes. Check that `public/mockServiceWorker.js` exists                             |
| Mock changes do not show                          | The data is kept in `sessionStorage`. Use "Reset mock data", or raise `STATE_VERSION` in `src/mocks/db/seed.ts`                   |
| Your bookings are gone                            | The mock data starts again when the tab closes, and when a new day starts in Colombo                                              |
| `NOT_SIGNED_IN` in the console on every page      | Normal for a visitor who is not signed in                                                                                         |
| A time is wrong by some hours                     | Every time is Colombo time. Use `src/shared/lib/dates.ts`, never `toLocaleString`                                                 |
| A price is 100 times too large                    | Money is in cents. Use `formatMoney`                                                                                              |
| Text shows as a key, such as `list.title`         | The feature's `text.ts` is not imported by that page or component                                                                 |
| A page is empty after changing `.env.local`       | Restart `npm run dev`                                                                                                             |
| Loaded movies do not appear                       | `npm run movies:sync` says why. Restart afterwards. `[mocks] generated/movies.json cannot be used` means that the file is damaged |
| Lint says that an import is not allowed           | See the rules in `docs/architecture.md`. Export it from the feature's `index.ts`                                                  |
| `docs/api-contract.md` fails in the tests         | The mock API changed. Run `npm run docs:api` and read the difference                                                              |
| Opening an address directly gives 404 when hosted | The host must answer every unknown path with `index.html`                                                                         |

## Tests

- `npm test -- src/features/booking` runs one folder. `npm run test:watch` runs again on each change.
- `npm run e2e -- e2e/booking.spec.ts --headed` shows the browser. Add `--trace on`, then
  `npx playwright show-trace test-results/<folder>/trace.zip`, to go through a test step by step.
- Do not run both kinds at the same time. On a busy computer, tests can fail because they are slow.
- Tests always use the seven supplied movies, whatever `movies:sync` loaded.
