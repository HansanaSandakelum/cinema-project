# Master prompt: cinema website frontend

You are a senior frontend engineer. Build the complete frontend for a single-location cinema in Sri Lanka: a public website with ticket booking, a member area, and a staff admin panel. The cinema has **one hall**.

This first version is a **test site**. It shows real movies and posters from TMDB (section 9), but no booking or payment is real.

The backend does not exist yet. Build against a mocked API that follows the contract in section 8 exactly, so that a real backend can replace the mock later without changing any component.

Read this whole prompt first. Then follow the phases in section 15, one at a time. Stop at the end of each phase and report what works before you continue.

---

## 1. Fill in before starting

Put these values in `src/config/site.ts`. Nothing else in the code may hard-code them. If a value is still in brackets, keep the bracketed text visible in the interface and carry on. Do not invent it.

| Setting | Value |
|---|---|
| Cinema name | [CINEMA NAME] (use "Your Cinema" until it is known) |
| Address, city | [Street address], [City], Sri Lanka |
| Hotline, email | [Hotline number], [Email address] |
| Social links | [Facebook], [Instagram], [TikTok] |
| Currency | LKR, shown as `Rs 1,200` |
| Time zone | `Asia/Colombo` |
| Payment provider | [PayHere or bank gateway] |
| Languages at launch | English. Structure the code so Sinhala and Tamil can be added |
| Maximum seats per booking | 10 |
| Test site | On. Controlled by `VITE_TEST_SITE` |

The hall, prices, movies, showtimes, food, offers and points rules are data from the API. They are never constants in components.

---

## 2. Design source

The approved design is in the `design/` folder, one file per screen. `design/README.md` maps each file to a route.

These files come from a design tool. Read them for exact copy, spacing, sizes, colours and layout. Do not copy their format into the app:

- `{{ name }}`, `<sc-for>` and `<sc-if>` are the tool's data, loop and condition syntax.
- `<dc-import name="Poster" film="king">` means "place that shared component here".
- Styles are inline because the tool needs them inline. Rebuild them with the Tailwind theme in section 5.
- `cqw` means a percentage of the page width. Use `vw` in the app.
- Seat maps, prices and movies in the files are samples. Real values come from the API.

`design/posters/` holds seven real posters that I supplied for testing. Copy them to `src/mocks/posters/`. Use these seven movies when TMDB has not been loaded:

| File | Title | Original title | Language | Genre | Length | Released |
|---|---|---|---|---|---|---|
| `avengers.jpg` | Avengers: Doomsday | | English | Action, Adventure | 150 min | 18 December 2026 |
| `king.jpg` | King | | Hindi | Action, Thriller | 197 min | 24 December 2026 |
| `jumanji.jpg` | Jumanji: Open World | | English | Adventure, Comedy | 126 min | 25 December 2026 |
| `eda-raa.jpg` | Eda Raa | එදා රෑ | Sinhala | Drama, Music | 140 min | 18 September 2026 |
| `sokari.jpg` | Eka Gei Sokari | එක ගෙයි සොකරි | Sinhala | Drama | 110 min | 4 December 2026 |
| `ice-age.jpg` | Ice Age: Boiling Point | | English | Animation, Comedy | [Length] | Coming soon, 5 February 2027 |
| `narnia.jpg` | Narnia: The Magician's Nephew | | English | Fantasy, Adventure | [Length] | Coming soon, 12 February 2027 |

The country is `LK` for Eda Raa and Eka Gei Sokari, `IN` for King, and `US` for the others.

The files are 400 x 600 pixels, so they look a little soft when they are shown larger. That is fine for the test site.

`design/hall.jpg` is the real photo of the hall. Copy it to `src/assets/hall.jpg`, make AVIF and WebP versions at 640, 1280 and 1600 wide during the build, and use it on the hall page.

If the design and this prompt disagree, follow the design for how things look and this prompt for how things behave. Tell me about the conflict.

---

## 3. Stack

Use exactly these. Do not add another library without asking me and saying why it is needed.

| Job | Library |
|---|---|
| Build | Vite |
| UI | React 19, TypeScript in strict mode |
| Styling | Tailwind CSS 4, with `@tailwindcss/vite` and CSS-first `@theme` |
| Routing | React Router (data router, lazy routes) |
| Server data | TanStack Query 5 |
| Forms | React Hook Form with Zod 4 and `@hookform/resolvers` |
| Booking draft state | Zustand. Use it only for the booking draft |
| Dialogs | Radix Dialog |
| Text and translation | i18next and react-i18next |
| QR code | qrcode.react |
| Fonts | `@fontsource` packages, self-hosted |
| Mock API | MSW |
| Tests | Vitest, Testing Library, Playwright, `@axe-core/playwright` |
| Code quality | ESLint, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-boundaries, Prettier |

Version notes, checked in December 2026:

- Install TypeScript 6.0, not 7. The current typescript-eslint does not support TypeScript 7 yet.
- Do not install eslint-plugin-jsx-a11y. It does not support ESLint 10 yet. Accessibility is checked with axe instead.
- MSW, React Router, Zod and i18next have all had major releases recently. Read their current documentation before writing code against them. Do not rely on memory.

---

## 4. Architecture

The two goals are that a new developer can find any piece of code quickly, and that a bug can be traced to one place.

```
design/                     design reference, never imported by the app
src/
  app/                      router, providers, layouts, error boundaries
    router.tsx
    providers.tsx
    layouts/                SiteLayout, BookingLayout, AccountLayout, AdminLayout
  config/                   site.ts, env.ts (environment values validated with Zod)
  features/                 one folder per business area
    movies/
    showtimes/
    booking/
    food/
    offers/
    rewards/
    auth/
    account/
    hall/                   the hall page and seat plan
    visit/                  directions, help, contact
    company/                about, careers, advertise, policies
    admin/
      today/ schedule/ movies/ bookings/ food/ offers/ members/ staff/
  shared/
    api/                    http client, error type, query client
    ui/                     Button, Field, Chip, Panel, Dialog, DataTable ...
    lib/                    money, dates, logger, small pure helpers
    i18n/                   setup, en/*.json
  mocks/                    MSW handlers, fixtures, in-memory database, posters, generated movies
  styles/index.css          Tailwind import and theme
e2e/                        Playwright tests
scripts/                    sync-movies.ts (section 9). Runs in Node, never in the browser
```

Every feature folder has the same shape. Leave out any part it does not need:

```
features/booking/
  api/          bookingApi.ts (requests), bookingQueries.ts (query and mutation hooks)
  model/        schemas.ts (Zod), types.ts (inferred), store.ts, pure logic
  components/   used only by this feature
  pages/        route components
  index.ts      the only file other folders may import from
```

### Rules

1. **Imports go one way:** `app` → `features` → `shared`. A feature never imports from inside another feature. It uses that feature's `index.ts`. `shared` never imports from `features`. Enforce this with eslint-plugin-boundaries, so breaking it fails the build.
2. **One door to the server.** Only files in an `api/` folder call the HTTP client. Components call hooks. No `fetch` anywhere else.
3. **Validate at the edge.** Parse every API response with its Zod schema. Infer all types from schemas with `z.infer`. Never write the same shape twice.
4. **Server data lives in TanStack Query.** Do not copy it into Zustand or component state. Define query keys once per feature in a key factory.
5. **The address bar is state.** Dates, filters, tabs, search and table pages live in the URL, so that pages can be shared and refreshed.
6. **Business rules are pure functions** in `model/`, with unit tests. Examples: totals for display, seat selection rules, schedule clashes, points earned.
7. **Pages compose, components display.** A page component reads the route, calls hooks and arranges components. Aim for files under 200 lines. Split them when they do more than one job.
8. **No** `any`, no `@ts-ignore`, no default exports except where a tool requires one, no commented-out code, and no barrel files except each feature's `index.ts`.

### Easy to debug

- One `ApiError` class with `status`, `code`, `message`, `requestId` and `fieldErrors`. Every failed request becomes one.
- One `logger` in `shared/lib`. Debug lines carry the area, for example `[booking] hold created`. Debug output is off in production.
- Error boundaries at app, layout and route level. A broken admin table must not take down the menu.
- Error screens show the `requestId`, so that support staff can match it to a server log.
- Add React Query Devtools in development only.
- Name Zustand actions and use its devtools middleware in development.

---

## 5. Design system

Modern, minimal and full screen. Every page runs from edge to edge with 36px side padding (18px on phones), with no maximum content width. Large type, few lines, lots of space, almost no boxes. Posters are the only loud thing. Before you add a border, a background or a label, check that the screen needs it.

**What each colour means**

| Colour | Use |
|---|---|
| Charcoal `page` | The background of every page and the top bar. Never use blue as a page background |
| Brass `action` | The main button, times you can book, your seats, focus |
| Seat blue `seat` | Selected day, selected menu item, second button, free standard seats |
| Copper `highlight` | Premium seats, "running low" |
| Slate `raised` | Behind posters that are not selected |
| Midnight `panel` | Staff admin menu and panels, the phone bottom bar, empty map and photo boxes. Nowhere else |

Put this in `src/styles/index.css`. It has been compiled and works:

```css
@import "tailwindcss";

@theme {
  --color-*: initial;
  --color-white: #ffffff;
  --color-page: #24252a;
  --color-strip: #2f3037;         /* unlit strip, poster loading */
  --color-raised: #474751;
  --color-line: #474751;
  --color-panel: #102948;
  --color-seat: #2f507b;
  --color-action: #e9c780;
  --color-action-hover: #b9924f;
  --color-highlight: #c58650;
  --color-urgent: #8e522d;
  --color-line-quiet: #505962;
  --color-line-strong: #878e96;   /* input lines, large words that are not selected */
  --color-taken: #3a3b42;         /* taken seats, giant background numbers */
  --color-soft: #9c9489;
  --color-mist: #d6d2c9;          /* second lines on posters and in the menu */
  --color-ink: #24252a;           /* text on brass, copper or white */
  --color-text: #fefcf8;
  --color-danger-text: #ffb4ab;
  --color-danger-panel: #3b1c1b;

  --font-sans: "Hanken Grotesk", "Gemunu Libre", "Anek Tamil", system-ui, sans-serif;

  --radius-control: 0.875rem;     /* buttons, day tiles, menu items */
  --radius-chip: 0.625rem;        /* showtime chips */
  --radius-panel: 1.375rem;       /* admin panels, phone bar */

  --text-showtime: 25vw;
  --text-hero: clamp(2.875rem, 7.2vw, 9.375rem);
  --text-title: clamp(2.5rem, min(5.5vw, 10vh), 8.25rem);
  --text-section: 1.5625rem;

  --ease-out-soft: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-cut: cubic-bezier(0.7, 0, 0.2, 1);

  --animate-rise: rise 1s var(--ease-out-soft) backwards;
  --animate-letters: letters 0.8s var(--ease-out-soft) backwards;
  --animate-bar: bar 0.8s var(--ease-out-soft) backwards;

  @keyframes rise { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }
  @keyframes letters { from { transform: translateY(105%); } to { transform: translateY(0); } }
  @keyframes bar { from { transform: translateY(-100%); } to { transform: translateY(0); } }
}
```

- **Only theme colours.** The default Tailwind palette is switched off on purpose. No hex values in components.
- **Contrast.** Text on `action`, `action-hover` and `highlight` is always `ink`. Text on `urgent`, `seat`, `panel` and `raised` is `text`. `soft` is only for second lines on `page`. Error text uses `danger-text`.
- **Type:** Hanken Grotesk only. Gemunu Libre renders Sinhala and Anek Tamil renders Tamil. Use tabular numbers for times and prices. Big text is weight 500, line height 0.96, letter spacing -0.045em. Body is 17px. Second lines are 15px.
- **Shape:** posters and strips have square corners. Buttons use `rounded-control`. No shadows on cards.
- **Buttons:** one brass button per view when possible. The second button is `seat` blue. Other choices are plain words: `text` when selected, `soft` when not.
- **Inputs:** no box. One `line-strong` line under the field, 2px `action` on focus, label above. Staff admin keeps boxed inputs.
- **Big word lists** (Offers, The hall, payment methods): large words, the selected one in `text`, the others in `line-strong`.
- **Wording.** Sentence case. No all-capital labels. Buttons say what happens: "Book 7:15 pm", not "Submit".
- **Icons.** Inline stroke SVG components in `shared/ui/icons`. No emoji.

### Motion

Use CSS only.

| Name | What happens | Time |
|---|---|---|
| Rise | Strips and posters come up from the bottom edge | 1 s, 90 ms apart |
| Light | The colour poster wipes up over the grey one (`clip-path`) | 0.75 s |
| Open | The clicked poster opens to the full-screen movie page | 0.85 s, `ease-cut` |
| Letters | Titles climb out from behind an edge | 0.8 s |
| Bar | The top bar slides down on first load only | 0.8 s |

- For **Open**, use React Router's `viewTransition` on the link, with a `view-transition-name` on the clicked poster only. The address must change to `/movies/:slug`, so that back and refresh work. Browsers without support simply go to the page.
- Animate only `transform`, `clip-path` and `opacity`. The one exception is the strip width on the home page.
- With `prefers-reduced-motion: reduce`, turn all of it off and show everything at once.
- Everything that works on hover must also work with keyboard focus and with a tap.

### Shared components

Build these first, each with all of its states: default, hover, keyboard focus, disabled, loading and error where they apply.

`Button` (primary, second, quiet), `Field` (label, hint, error, line input), `Select`, `Checkbox`, `Stepper`, `DayTiles`, `WordTabs` (words with an underline or a colour change), `BigWordList`, `ShowtimeChip`, `MovieStrip`, `Poster`, `StatusTag` (neutral, highlight, light, danger), `Panel` (staff admin only), `Dialog`, `DataTable` (sorting, paging, empty, loading), `Skeleton`, `EmptyState`, `ErrorState`, `Toast`, `Countdown`.

Show them all on a development-only route, `/dev/ui`.

### Posters

- `Poster` has a 2:3 frame, `object-fit: cover`, a fixed width and height, square corners, and alt text "Poster for {title}". Never stretch it.
- Posters that are not selected on the home page are grey. All other posters are in full colour.
- While it loads, show a `strip` block. If it is missing or fails, show the same block with the movie title.
- Any text on a poster stands on a dark fade. White text must reach 4.5:1 on the brightest poster.

### Seat status

Show it as plain text beside the time: "Seats available", "Filling up", "Last few seats", "Sold out". Sold-out showings cannot be booked. Colour alone is not enough.

---

## 6. Public website

| Route | Design file | What it does |
|---|---|---|
| `/` | Main | One full screen: the day's showings as strips, local movies, booking |
| `/movies` | Movies | All movies by category, with filters and booking on hover |
| `/movies/:slug` | Movie | Details, trailer, cast, all days and times together |
| `/hall` | Experiences | Hall photo, facts, seat plan with prices |
| `/offers` | Offers | Offers list and giveaway |
| `/rewards` | Rewards | How points work, with an earnings slider |
| `/visit` | Visit | Map, hours, parking, common questions, contact form |
| `/about` `/careers` `/advertise` | Company | Split this design file into three routes |
| `/policies/terms` `/policies/privacy` `/policies/refunds` | none | Simple text pages, content from the API |
| `/sign-in` | SignIn | Mobile number, then a 6-digit code |
| `/account/tickets` `/account/points` `/account/details` | Account | Upcoming ticket, past visits, points history, profile |
| `/book/:showtimeId/seats` | Booking | Step 1 |
| `/book/:showtimeId/food` | BookingFood | Step 2 |
| `/book/:showtimeId/payment` | BookingPay | Step 3 |
| `/book/return` | none | Where the payment provider sends people back |
| `/tickets/:reference` | BookingDone | The ticket with its QR code |
| `/credits` | none | Movie data credit (section 9) |
| `*` | none | Not found page with a link to movies |

### One hall

- One hall means one movie at a time. Never show a hall name, a hall filter or a hall choice while the API returns a single hall. Keep `hallId` in the data, so that a second hall can be added later without changing the contract.

### Top bar (`SiteHeader`, all public pages)

- Fixed at the top, full width, 68px high, charcoal at 94% with blur. Logo and cinema name on the left, five links in the centre, search, account and one button on the right.
- The current page has a `seat` blue tile and `aria-current="page"`. Hover is the same blue at 55%.
- The button is brass and depends on the page: "Book 7:15 pm", "Join free", "Show ticket". Home and Movies have no button, because booking is on the posters.
- Search goes to `/movies` and puts the cursor in a search field at the end of the filter row (`?q=`).
- The test site bar sits above it. Sign-in has no top bar, only a close button.
- Below 640px, use the bottom bar from the `Phone*` files instead.

### Home (`Main`)

One full screen (`100dvh`, at least 680px high). The same movie can appear twice in a day, because the strips show showings, not movies.

- **Left:** day tiles for today and the next four days, then "Soon". Below them, `All movies`, `Local`, `International`. At the bottom: title, facts, one line about the movie, "Book 7:15 pm", "Details", and seat status with the lowest price.
- **Right:** one strip for each showing that day, in time order. The selected strip is wide and in full colour. The others are narrow, grey and show the title sideways.
- Pointing at a strip, focusing it or tapping it selects it and changes the left side. Clicking a selected strip opens the movie page.
- The first selected strip is the next showing that has not started. Started showings are dimmed and cannot be booked. When all of today has started, open on tomorrow.
- "Soon" shows coming soon movies with "Remind me". The button asks for a mobile number, then changes to "Reminder set".
- The address holds the choices: `?date=2026-12-26&show=local`.
- **Local movies:** local means the movie was made in Sri Lanka (`originCountry` is `LK`). Never decide this from the language, because a Tamil movie can be from India.
- Days with no movie for the current choice are dimmed but still work. The empty view says "No local movies on Saturday" and has a button to the next day that has one.

### Movies (`Movies`)

- All movies, grouped under a heading for each category. Use the first genre in `genres`, so that a movie appears once. Leave out empty groups. Coming soon movies are in the same groups, with their date.
- Filters: category as words, then language and day as selects. The day list includes "Coming soon". Keep them all in the address.
- Five posters across from 1000px, three from 760px, two below that.
- **On hover, focus or tap**, a panel comes up over the lower part of the poster with the days and times. Each time links to `/book/:showtimeId/seats` for **that** showing. "Movie details" is the last line. Coming soon movies show the date and "Remind me".
- On touch, the first tap opens the panel. It does not leave the page.
- No match: "No movies match these filters" with "Show all movies".

### Movie page (`Movie`)

Full screen. A blurred copy of the poster fills the background, and the sharp poster stands on the right and fades at its edges. Use `backdropUrl` when there is one. Title, story, facts, director, cast, and all days with times as large text. Choosing a time changes the button in the top bar. The round play button opens the trailer.

### Hall, Offers, Rewards, Visit, Company, Sign in, Account

Follow the files. Offers shows the detail of the selected offer beside the list. Sign in uses a very large phone number field, then a code. Account shows tonight's ticket on the left, and past visits, points and details on the right.

### Every screen that loads data

Design and build four states: loading (skeletons shaped like the content), empty (say what to do next), error (what went wrong and a retry button) and ready.

---

## 7. Booking flow

This is the most important part. It must be correct before it is pretty.

**Steps:** seats → food → payment → ticket.

**Booking bar:** booking has its own top bar: logo, back, `Seats` `Food` `Pay`, then seats, total and the next button. Use the server's quote for the total as soon as there is one. People can go back to a finished step, but not forward past an unfinished one. The hold line is not drawn in the design. Put it under the bar, in the centre.

1. **Seats** (`Booking`)
   - **Map on the left:** a curved white screen line, then the rows bent towards it. Move each seat up by `1.7vw * x * x` and turn it by `-7deg * x`, where `x` goes from -1 at the left end to 1 at the right end. Work out `x` from the seat map of the API. Never assume 14 seats.
   - Free seats show their number. Standard is `seat`, premium is `highlight`, yours is `action`, and taken is `taken` with no number. Accessible spaces show the wheelchair symbol.
   - **"How many people?"** 1 to 8. It picks the best free seats next to each other. Write it as a pure function `pickBestSeats(seatMap, count)` in `features/booking/model`, with unit tests:
     1. Use free seats only. Never choose an accessible space automatically.
     2. Look for seats in one row that no aisle splits. Allow an aisle only when nothing else fits.
     3. Go through standard rows first, from about two thirds of the way back and then forward. Then premium rows.
     4. In a row, take the group nearest the centre.
     5. If the group is premium, say so: "Best seats together are in Premium." If there is none: "No 6 seats together. Please choose on the map."
   - People can also click seats one by one, up to 10. When someone reaches the limit, explain it next to the map.
   - **"View from F7":** a small drawing of how large the screen looks from the seat that is hovered or focused. It is a CSS transform: smaller for rows further back, turned for seats at the side. Label it as a guide in the alt text or caption. Never call it a photo.
   - **"Your seats":** a button for each seat that removes it.
   - Below 1040px, the side column goes above the map. Below 640px, follow `PhoneSeats` with Left, Centre and Right, and add "How many people?" above the map. Touch targets are at least 44px.
   - Draw rows, seat numbers, aisles, seat types, status and accessible spaces from the seat map in the API. Never assume a hall shape.
   - Each seat is a real `<button>` with a label such as "Row F seat 7, standard, Rs 1,200". Arrow keys move between seats.
   - Warn before leaving a single empty seat between chosen and taken seats, but allow it.
   - Refresh the seat map every 15 seconds while this step is open. If a chosen seat is taken, remove it and say so: "Someone just took F8. Pick another seat to carry on. F7 is still yours."
2. **Hold**
   - "Add food" creates a hold on the server. The server returns `expiresAt`. The browser never decides how long a hold lasts.
   - Show "Your seats are held until 6:52 pm" on every later step. In the last two minutes, switch to a countdown and announce it politely to screen readers.
   - When the hold ends, stop the flow, explain it, and offer to pick seats again. Keep the food choices.
3. **Food**
   - Six full-height strips. An item turns from grey to white with its colours when it is added. Scroll sideways when there are more than six. Sold-out items are not shown. The button reads "Skip food" while nothing is chosen.
   - Choose when it should be ready: before the movie or at the interval.
4. **Payment**
   - Contact details on the left. Payment methods as large words, the quote lines, promo code, points and terms on the right. The total also stands very large at the bottom, cut by the edge of the screen. That one is decoration, so hide it from screen readers. The promo code field is not drawn in the design, so use the normal line input.
   - Collect full name, mobile number, email, promo code, points to use (signed-in members only) and agreement to the terms. Guests can book without an account.
   - **The server calculates the total.** Ask for a new quote whenever seats, food, promo or points change, and show the quote's lines.
   - Never collect or store card details in this app. "Pay now" creates a payment and sends the person to the provider's hosted page.
   - Send an `Idempotency-Key` header, so that a double tap cannot charge twice. Disable the button while waiting.
5. **Return and ticket**
   - `/book/return` does not trust anything in the address. It asks the API for the booking status and keeps checking for up to 60 seconds.
   - Paid: go to the ticket. Failed: explain, and let the person try again if the hold is still valid. Still pending: say the ticket will come by email and SMS, and show the reference.
   - The ticket says "See you at 7:15.", with the time from the booking.
   - The ticket shows the poster, date, time, seats, food pickup, reference and a QR code made from the `qrPayload` the API returns. Actions: download, add to calendar (`.ics` file), directions.

Keep the draft in a Zustand store saved to `sessionStorage`, keyed by showtime. Save only IDs, quantities and the chosen pickup time. Do not save names, phone numbers or email addresses. Opening a later step without a valid hold sends the person back to seats.

---

## 8. API contract

This contract is the agreement with the future backend. Write it as Zod schemas, implement it in MSW, and document it in `docs/api-contract.md`.

**General rules**

- Base address from `VITE_API_URL`, with paths under `/api/v1`. JSON in camelCase.
- Money is a whole number of cents with a currency: `{ "amount": 120000, "currency": "LKR" }` is Rs 1,200.
- Dates and times are ISO 8601 in UTC. Show them in `Asia/Colombo`, whatever the visitor's own time zone is. A "day" at the cinema is a Colombo date.
- Sign-in uses a secure, httpOnly session cookie. Send requests with credentials. Never store a token in the browser.
- Lists return `{ "items": [], "page": 1, "pageSize": 20, "total": 0 }`.
- Errors return `{ "error": { "code": "SEAT_TAKEN", "message": "...", "requestId": "...", "fieldErrors": {} } }`.
- Error codes the interface must handle: `VALIDATION_FAILED`, `NOT_SIGNED_IN`, `NOT_ALLOWED`, `NOT_FOUND`, `SEAT_TAKEN`, `SEAT_LIMIT`, `HOLD_EXPIRED`, `SHOWTIME_STARTED`, `PROMO_INVALID`, `POINTS_NOT_ENOUGH`, `PAYMENT_FAILED`, `SCHEDULE_CLASH`, `RATE_LIMITED`.

**Main shapes**

```
Movie        id, slug, title, originalTitle?, synopsis, genres[], language, subtitles[],
             durationMin, ageRating, releaseDate, originCountry, status: showing | coming_soon | ended,
             posterUrl?, backdropUrl?, trailerUrl?, cast[{name, role}], director, featured
Hall         id, name, description, features[], seatCount, accessibleSeatCount, photoUrl?
Showtime     id, movieId, hallId, startsAt, endsAt, format: 2D | 3D,
             availability: available | filling | last_few | sold_out, priceFrom
SeatMap      showtimeId, rows[{label, seats[{id, number, type, status, accessible, gapBefore}]}],
             seatTypes[{type, name, price}]        status: free | held | sold
Hold         id, showtimeId, seatIds[], expiresAt
FoodItem     id, name, description, price, imageUrl?, category, available
Quote        lines[{label, amount}], discount?, pointsUsed, total, pointsEarned
Booking      reference, status: pending | paid | failed | cancelled | refunded,
             showtime, movie, hall, seats[], food[], total, qrPayload?, createdAt
Offer        id, title, description, valueLabel, howItApplies, startsAt?, endsAt?, membersOnly
Member       id, name, mobile, email?, birthday?, cardNumber, points, notifyNewTickets
PointsEntry  id, description, date, change, balance
```

**Public endpoints**

```
GET    /movies?status=&language=&genre=&origin=local|international&q=
GET    /movies/:slug
GET    /showtimes?from=2026-12-25&to=2026-12-31&movieId=
GET    /showtimes/:id
GET    /showtimes/:id/seats
GET    /halls                             returns one hall for now
GET    /offers
GET    /food
GET    /pages/:slug                       policies and about text
POST   /reminders                         { movieId, mobile }
POST   /holds                             { showtimeId, seatIds }
GET    /holds/:id
DELETE /holds/:id
POST   /quotes                            { holdId, food[], promoCode?, pointsToUse? }
POST   /bookings                          { holdId, food[], pickup, contact, promoCode?, pointsToUse? }
                                          returns { reference, accessToken, paymentRedirectUrl }
GET    /bookings/:reference               owner session, or the guest accessToken in a header
POST   /bookings/:reference/cancel
POST   /contact   POST /advertise   POST /job-applications   POST /giveaways/:id/entries
```

**Sign-in and account**

```
POST   /auth/code            { mobile }
POST   /auth/verify          { mobile, code }
POST   /auth/sign-out
GET    /me    PATCH /me
GET    /me/bookings    GET /me/points
```

**Admin** (every endpoint checks the staff role on the server)

```
GET    /admin/me
GET    /admin/today?date=
GET    /admin/showtimes?from=&to=   POST   PATCH /:id   DELETE /:id   POST /copy-week
GET    /admin/movies            POST   PATCH /:id   POST /admin/uploads
GET    /admin/bookings?q=&date=&status=&page=
GET    /admin/bookings/:reference
POST   /admin/bookings/:reference/check-in   /move-seats   /refund
GET    /admin/food    POST   PATCH /:id
GET    /admin/offers  POST   PATCH /:id
GET    /admin/members?q=   GET /:id   POST /:id/points
GET    /admin/staff   POST /invitations   PATCH /:id
```

For guests, keep the booking `accessToken` in memory and `sessionStorage` only. Send it in a header, never in the address.

**Mock data**

- One hall: 8 rows of 14 seats, with aisles after seats 4 and 10. Rows G and H are premium. A1 and A14 are wheelchair spaces. This is a sample layout, kept in one file, `src/mocks/fixtures/hall.ts`, because the real one is [ROWS AND SEATS].
- Movies: the generated TMDB file when it exists, otherwise the seven supplied movies.
- Showings: write `buildDay(movies, date)` as a pure, tested function. Start at 9:30 am, place movies one after another by their real running time plus 20 minutes of cleaning, round each start up to 5 minutes, and start nothing after 10:15 pm, and always have a showing between 7:00 and 7:45 pm. Leave a gap when needed. Change the order each day, so that every movie gets an evening showing during the week. Two showings must never overlap.
- Generate 7 days relative to today, so that the site never looks empty.
- Sample prices: Rs 1,200 standard and Rs 1,800 premium. Points: 3 for every Rs 100 spent, and 1 point is worth Rs 1.
- Keep mock changes in memory, so that a held seat shows as held.
- Add realistic delays of 200 to 600 ms. Add a development-only panel that can force the next request to be slow, fail, return `SEAT_TAKEN`, or expire the hold.
- Mock the payment page as a clearly labelled "Test payment" screen with Pay, Fail and Leave pending buttons. It must not look like a real provider.

---

## 9. Real movies and posters for the test site

Use The Movie Database (TMDB) for titles, posters, wide images, cast and trailers. Do not take images from another cinema's website, from an image search, or from any other site.

Read these before writing code, because details can change:
- https://developer.themoviedb.org/docs/getting-started
- https://developer.themoviedb.org/docs/image-basics
- https://www.themoviedb.org/api-terms-of-use

**How it works**

1. I create a free TMDB account and put my API Read Access Token in `.env.local` as `TMDB_TOKEN`. It must **not** start with `VITE_`, or it would be published in the browser. Make sure `.env.local` is in `.gitignore`.
2. `npm run movies:sync` runs `scripts/sync-movies.ts` in Node. It sends the token as a Bearer header.
3. The script asks for now playing and upcoming movies with `region=LK`. If there are fewer than 6 now playing, it fills the list with movies playing in `region=IN`, then with no region. It skips anything marked adult, and anything without a poster or running time.
4. For 8 movies now showing and 4 coming soon, it gets details with `append_to_response=credits,videos,release_dates`.
5. It maps each one to our `Movie` shape, checks it with the same Zod schema, and writes `src/mocks/generated/movies.json`. Unknown values are left out, never invented. TMDB's data never reaches a component in its own shape.
6. The file stores image **addresses** on `https://image.tmdb.org/t/p/`, not image files: `w342` and `w500` for cards, `w780` for the movie page, `w1280` for wide images. Use `srcset`.
   Map `origin_country` to `originCountry`.
7. Optional: `config/test-movies.json` can hold a list of TMDB movie IDs. When it has any, use those movies instead, in that order.
8. With no token, or if TMDB cannot be reached, the script says so clearly and the site uses the seven supplied movies. The build must never fail because of this.

Put `src/mocks/generated/` in `.gitignore`. Run the sync again when the movies need refreshing.

**Rules that must be followed**

- Credit TMDB on `/credits`, linked from the footer, with one of its approved logos and the notice its terms require. Copy the current wording from the terms page. It is usually close to this: "This product uses the TMDB API but is not endorsed or certified by TMDB."
- Free TMDB use is for non-commercial projects only. This is for testing. Before the cinema sells a ticket, either get a commercial agreement with TMDB or use posters supplied by the film distributors.
- At launch, staff add posters in `/admin/movies`. Because the app only reads `posterUrl` and `backdropUrl`, no component changes.

**Test site behaviour, when `VITE_TEST_SITE=true`**

- A slim bar on every page: "Test site. Showtimes and bookings are not real."
- `<meta name="robots" content="noindex, nofollow">` and a `robots.txt` that blocks everything. Recommend password protection for any hosted copy.
- Tickets carry the word "TEST".

---

## 10. Staff admin

Routes under `/admin`, loaded as a separate bundle, so that visitors never download it. Follow the `Admin*` design files.

| Route | Main jobs |
|---|---|
| `/admin` | Seats sold, sales, food sales, new members, today's showings as posters coloured up to their share of sold seats, things that need attention |
| `/admin/schedule` | The whole week on one screen, one row per day with a time axis. Add, edit, remove and copy to next week. Show 20 minutes of cleaning after each showing |
| `/admin/movies` | List and edit form with poster upload, trailer link, country, dates and "feature on the home page" |
| `/admin/bookings` | Search, details, check in by reference or camera scan, move seats, refund |
| `/admin/food` | Items, prices, stock and availability |
| `/admin/offers` | Create, schedule and end offers |
| `/admin/members` | Search, visits, points adjustments with a required reason |
| `/admin/staff` | Invitations and roles |

- **Roles:** manager (everything), scheduler (schedule and movies), box office (bookings and check-in), kitchen (food), marketing (offers and home page). Hide what a role cannot use, and block the route too. This is for convenience only. The server is what enforces it.
- **Clashes:** block a showing that overlaps another one or its cleaning time, and name the showing it clashes with.
- **Risky actions** (remove a showing, refund, change points) open a dialog that states the exact effect: "65 people have tickets. Removing this showing refunds all of them."
- **Unsaved changes:** warn before leaving a form that has them.
- Admin works well from 1024px and stays usable on a tablet. Check-in also works on a phone.

---

## 11. Forms

- Show the label above the field. Never use the placeholder as the label.
- Check a field when the person leaves it, then again while they correct it. On submit, move focus to the first field with a problem.
- Show the server's `fieldErrors` beside the matching fields.
- Accept Sri Lankan mobile numbers as `07XXXXXXXX` or `+947XXXXXXXX`, with or without spaces. Send them as `+947XXXXXXXX`.
- Errors say how to fix the problem: "Enter all 10 digits, starting with 0."
- Use the right `autocomplete`, `inputmode` and `type`, including `one-time-code` for the sign-in code.

---

## 12. Quality bar

**Accessibility (WCAG 2.2 AA)**
- Everything works with a keyboard alone, including the seat map and the schedule.
- Focus is always visible: a 3px `action` ring.
- Add a skip link, real landmarks, one `h1` per page, and move focus to the page title after navigation.
- Announce price changes, seat changes and errors through a polite live region.

**Responsive**
- Works from 360px to 1920px with no sideways page scroll. Follow the `Phone*` files below 640px, with the bottom tab bar.

**Performance**
- Targets on a mid-range phone with a 4G connection: largest content within 2.5 s, layout shift under 0.1, and interaction delay under 200 ms.
- First load of the public site under 180 KB of compressed JavaScript.
- Set width and height on images, lazy-load those below the first screen, and load only the font weights and scripts in use.

**Search engines**
- Unique title, description and social image per page, plus Movie and ScreeningEvent structured data on movie pages.
- This is a client-rendered app. Keep page metadata in route modules, so that pre-rendering or server rendering can be added later.

**Security**
- No secrets in the frontend. Everything that starts with `VITE_` is public.
- Never use `dangerouslySetInnerHTML` with API content.
- Never log personal details, tokens or ticket codes.

**Text**
- All visible text goes through i18next, with one JSON file per feature. Movie titles show in their own script when `originalTitle` exists, with the correct `lang` attribute.

---

## 13. Tests

- **Unit:** money and date formatting, seat rules, `pickBestSeats`, the local filter, category groups, hold countdown, `buildDay`, schedule positions, clash detection, mapping a TMDB movie to our shape, points, phone number parsing.
- **Component:** the seat map, booking options on posters, food stepper, payment form and schedule, including keyboard and touch use.
- **End to end with the mock API:**
  1. Guest books two seats with food, pays, and sees the ticket.
  2. A chosen seat is taken by someone else.
  3. The hold expires during payment.
  4. Payment fails and is tried again.
  5. A member signs in and uses points.
  6. Staff add a showing, meet a clash, fix it, and see it on the public site.
  7. Staff check in a booking.
  8. The site works with the generated movies file and without it, and a broken poster address shows the fallback.
- Run axe on every route. No serious or critical issues.
- Test what the person sees and does, not internal details.

---

## 14. Documentation

- `README.md`: how to run, build and test, the environment values, and how to turn the mock API off, and how to get a TMDB token and load real movies.
- `docs/architecture.md`: the folder rules, and "how to add a feature" in steps.
- `docs/api-contract.md`: every endpoint with an example request and response. The backend will be built from this file.
- `docs/debugging.md`: where to look for common problems, and how to use the development panel.
- `.env.example` with `VITE_API_URL`, `VITE_USE_MOCKS`, `VITE_TEST_SITE` and an empty `TMDB_TOKEN`, with a note about which ones are public.

---

## 15. Phases

Finish each phase completely. At the end, run type checking, linting, tests and the build, and fix every problem. Then tell me what works, what you decided, and what is missing, and wait for my "continue".

1. **Foundation:** project setup, theme, fonts, lint rules, folders, HTTP client, error handling, i18n, layouts, `/dev/ui` with all shared components.
2. **Contract and mocks:** all schemas, MSW handlers, fixtures, `buildDay`, `movies:sync`, the development panel, `docs/api-contract.md`.
3. **Browse:** home, movies, movie details, the hall, offers, credits, visit, company and policy pages.
4. **Booking:** the full flow in section 7, with every failure case.
5. **Members:** sign-in, account, rewards.
6. **Admin:** all eight areas, with roles.
7. **Finish:** accessibility, performance, metadata, end-to-end tests, documentation.

Commit in small steps, with messages that say what changed and why.

---

## 16. Definition of done

- Every route in sections 6 and 10 works with the mock API and matches the design.
- Setting `VITE_USE_MOCKS=false` and `VITE_API_URL` is the only change needed to use a real backend that follows the contract.
- Type checking, linting, unit tests, end-to-end tests and the production build all pass.
- The TMDB token does not appear anywhere in the production build. Search the `dist` folder to prove it.
- Each time on the site opens its own showing.
- No blue page backgrounds, and no sideways page scroll.
- No hard-coded colours, prices, hall layouts or cinema details in components.
- No placeholder functions, dead buttons or links that go nowhere. If something is not built, leave it out and list it in the report.

## 17. When you are unsure

- If a choice is easy to change later, pick the simpler one, note it in your report and continue.
- If it affects the API contract, payments, personal data or the folder rules, stop and ask me first.
- Never claim that something works unless you ran it.

Start with phase 1. Before writing code, list the files you will create and any question that blocks you.
