# Cinema website

The website, booking flow and staff admin of a cinema with one hall. This is a **test site**: the
movies are real, but no booking or payment is.

## Start

Node 22.12 or newer.

```
npm install
npm run dev
```

There is no backend yet. A mock API answers in the browser, and keeps its data until you close
the tab. The "Mock API" button at the bottom right (development only) makes the next request slow
or failing, ends a hold, takes a seat, and signs in a member or a staff role.

- Every shared component: http://localhost:5173/dev/ui
- Member sign-in: any mobile number, code `123456`. `077 000 0001` has points, visits and a ticket
- Promo code: `TEST10`

## Documentation

| File                                         | For what                                     |
| -------------------------------------------- | -------------------------------------------- |
| [docs/architecture.md](docs/architecture.md) | Folders, rules, and how to add a feature     |
| [docs/debugging.md](docs/debugging.md)       | Where to look when something is wrong        |
| [docs/api-contract.md](docs/api-contract.md) | Every endpoint. The backend is built from it |

## Commands

| Command               | What it does                                           |
| --------------------- | ------------------------------------------------------ |
| `npm run dev`         | Starts the site                                        |
| `npm run build`       | Checks types and builds to `dist/`                     |
| `npm test`            | Unit, component and contract tests                     |
| `npm run preview`     | Shows the built site from `dist/`                      |
| `npm run typecheck`   | Checks types                                           |
| `npm run format`      | Formats every file                                     |
| `npm run e2e`         | Browser tests, with the Chrome on this computer        |
| `npm run lint`        | Lint rules, folder borders included                    |
| `npm run movies:sync` | Loads real movies from TMDB                            |
| `npm run docs:api`    | Updates `docs/api-contract.md` after a contract change |

## Settings

Copy `.env.example` to `.env.local`. Everything that starts with `VITE_` is public.

| Name             | Meaning                                             |
| ---------------- | --------------------------------------------------- |
| `VITE_API_URL`   | Backend address, without `/api/v1`                  |
| `VITE_USE_MOCKS` | `false` turns the mock API off                      |
| `VITE_TEST_SITE` | `true` shows the test bar and blocks search engines |
| `TMDB_TOKEN`     | Private. Only `movies:sync` reads it                |

To use a real backend, set `VITE_USE_MOCKS=false` and `VITE_API_URL`. The backend must follow
[docs/api-contract.md](docs/api-contract.md).

Facts about the cinema, such as its name and hotline, are in `src/config/site.ts`. Text in
[brackets] is waiting for real details.

## Put it online

1. Set the values above on the build server, and run `npm run build`.
2. Upload `dist/`. The host must answer every unknown path with `index.html`, because the pages are
   made in the browser.
3. Turn on compression and HTTP/2. Files in `assets/` never change, so they can be cached for a year.
   `index.html` and `mockServiceWorker.js` must not be cached.

For the real opening, set `VITE_TEST_SITE=false`. This removes the test bar and lets search engines
in.

## Real movies

1. Make a free account on themoviedb.org. Under Settings, API, copy the **API Read Access Token**.
2. Put it in `.env.local` as `TMDB_TOKEN=...`
3. Run `npm run movies:sync`, then restart the site.

Without it, the site shows the seven supplied movies. To choose movies yourself, list their TMDB
numbers in `config/test-movies.json`.

TMDB is free for non-commercial use only, and its data may be kept for six months at most. Before
the cinema sells a ticket, get a commercial agreement with TMDB, or use posters from the film
distributors.

Protect any copy that you put online with a password.

The credits page also needs one of TMDB's approved logos. Download an SVG from
<https://www.themoviedb.org/about/logos-attribution> and save it, unchanged, as
`src/assets/tmdb-logo.svg`. The page shows it as soon as the file exists.
