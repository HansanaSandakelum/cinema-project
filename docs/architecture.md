# Architecture

Two goals: a new developer finds any piece of code quickly, and a bug can be traced to one place.

## Folders

```
src/
  app/        router, providers, layouts, error screens, the home page, /dev/ui
  config/     site.ts (facts about the cinema), env.ts (checked environment values)
  features/   one folder for each business area: movies, showtimes, booking, food, ...
  shared/     api/ (HTTP client, errors), ui/ (components), lib/ (small helpers), i18n/ (texts)
  mocks/      the mock API: handlers, data, posters, the development panel
  styles/     index.css (theme colours, sizes), motion.css (every movement)
  test/       test setup and the tests of whole pages
e2e/          browser tests
scripts/      Node only: movies:sync, sizes of the hall photo, starting the tests
design/       the approved design. For reading only, never imported
```

A feature has these parts, and leaves out what it does not need:

```
features/offers/
  api/          offersApi.ts (requests), offerQueries.ts (hooks around them)
  model/        schemas.ts (Zod), rules as pure functions
  components/   used by this feature only
  pages/        one component for each route
  text.ts       adds the texts of the feature when it loads
  index.ts      the only file that other folders may import
```

`features/admin` has one such folder for each of its eight areas, and `common/` for what they share.

## Rules

`npm run lint` checks the first three.

1. **Imports go one way:** `app` → `features` → `shared`. A feature uses another feature only
   through its `index.ts`. `shared` never imports a feature.
2. **One door to the server.** Only files in an `api/` folder call `apiRequest`. Nothing else uses
   `fetch`. Components use hooks.
3. **Only theme colours**, no `any`, no default exports.
4. **Every answer is checked** with a Zod schema. Types come from the schema with `z.infer`.
5. **Server data stays in TanStack Query.** It is never copied into Zustand or component state. Each
   feature has one place for its query keys.
6. **The address is state.** Dates, filters, tabs, search and open items are in the URL.
7. **Business rules are pure functions** in `model/`, with unit tests. The server still decides:
   prices, holds and roles in the browser are for display only.
8. **Files stay under about 200 lines.** Pages compose, components display.

## How a page loads

- `src/app/router.tsx` lists every route. Each page is a file of its own, loaded when it is opened.
  Only the home page is in the first bundle. Staff admin is never downloaded by visitors.
- The movie routes have a `loader` that asks for the movies and times while the page code is still
  loading. It returns nothing. The page reads the same answer through its hook, and shows its own
  loading and error states.
- `src/shared/ui/firstPoster.ts` lets the main poster of a first visit load before the others.
- First load must stay under **180 KB** of compressed JavaScript.

## Page details for search engines

Every page renders `<PageMeta>` with its title, description and picture. A page that belongs to one
person, such as a ticket, has `personal`, which keeps it out of search engines. Movie pages also
render `<StructuredData>` with the movie and its showings.

These details are made in the browser. Google reads them. WhatsApp and Facebook do not run
JavaScript, so their link previews need pre-rendering or server rendering. The details are in the
route components, so that this can be added without rewriting pages.

## State in the browser

| What                                | Where                                       |
| ----------------------------------- | ------------------------------------------- |
| Answers of the server               | TanStack Query, in memory                   |
| Seats, food and pickup of a booking | Zustand and `sessionStorage`. IDs only      |
| The access token of a guest booking | Memory and `sessionStorage`                 |
| Filters, tabs, open items           | The address                                 |
| Choice for motion                   | `localStorage`                              |
| Sign-in                             | An `HttpOnly` cookie. Scripts cannot see it |

Names, phone numbers, email addresses and card details are never saved.

## Add a feature

Example: gift cards at `/gift-cards`.

1. **Contract.** Agree on the endpoint. Write its shape in
   `src/features/gift-cards/model/schemas.ts`.
2. **Mock.** Add a handler in `src/mocks/handlers/` and its list to `handlers/index.ts`. Put the
   data in `src/mocks/db/seed.ts`, and raise `STATE_VERSION` there. Add an example to
   `src/mocks/contract/examples.ts`, then run `npm run docs:api`.
3. **Requests.** `api/giftCardsApi.ts` calls `apiRequest` with the schema.
   `api/giftCardQueries.ts` has the keys and hooks.
4. **Rules.** Pure functions in `model/`, with tests beside them.
5. **Texts.** `src/shared/i18n/en/gift-cards.json`, a line in `src/shared/i18n/types.d.ts`, and a
   `text.ts` like the one in `features/offers`.
6. **Page.** `pages/GiftCardsPage.tsx` with `<PageMeta>`, one `<PageTitle>` or `<RisingTitle>`, and
   the loading, empty and error states. Reuse `src/shared/ui`, which you can see at `/dev/ui`.
   Movement comes from `src/styles/motion.css`.
7. **Door.** `index.ts` exports a loader for the page, as in `features/offers/index.ts`.
8. **Route.** Add it to `src/app/router.tsx`, and a menu link if it needs one.
9. **Tests.** Add the path to the list in `e2e/foundation.spec.ts`, which checks accessibility and
   sideways scroll, and to `e2e/site.spec.ts`, which checks the page details. Test what a person
   does in `src/test/pages/`.
10. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e` and `npm run build`.
