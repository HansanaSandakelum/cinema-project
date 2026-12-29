# API contract

<!-- Made by `npm run docs:api`. Edit src/mocks/contract/, not this file. -->

The backend is built from this file. The frontend checks every answer with the Zod schemas in
`src/features/*/model/schemas.ts`, so those schemas are the exact definition of each shape.
The examples below come from the running mock API, and a test keeps them up to date.

## General rules

- Every path starts with `/api/v1`. Bodies are JSON in camelCase, except the picture upload.
- **Money** is a whole number of cents: `{ "amount": 120000, "currency": "LKR" }` is Rs 1,200.
- **Times** are ISO 8601 in UTC. A **day**, such as `from=2026-12-28`, is a date in Asia/Colombo.
- **Mobile numbers** are sent and returned as `+947XXXXXXXX`.
- **Lists** return `{ "items": [], "page": 1, "pageSize": 20, "total": 0 }`. Lists that are always
  short (movies, showtimes, food, offers, halls, staff) return everything on one page.
- **Unknown facts are left out.** The field is missing. It is not null and not an empty text.
  The one exception is `stock`, where `null` means "no limit".
- An endpoint that says "Returns nothing" answers with status 204 and an empty body.
- Send an `X-Request-Id` header with every answer. The interface shows it with errors, so that
  support staff can find the server log.

## Who may call what

- **Public** endpoints need nothing.
- **Member** endpoints need the session cookie from `POST /auth/verify`. It must be `HttpOnly`,
  `Secure` and `SameSite`. The browser sends requests with credentials, so a backend on another
  address must allow this site by name in its CORS rules.
- **Guest booking** endpoints accept the `accessToken` of that booking in the `X-Booking-Token`
  header. It is never in the address.
- **Staff** endpoints check the staff role on the server, on every request. Hiding a menu item in
  the browser protects nothing.

| Role       | May use                 |
| ---------- | ----------------------- |
| manager    | Everything              |
| scheduler  | Today, schedule, movies |
| box_office | Today, bookings         |
| kitchen    | Today, food             |
| marketing  | Today, offers, movies   |

## Errors

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "For developers. The interface shows its own text.",
    "requestId": "a1b2c3",
    "fieldErrors": { "mobile": "Enter all 10 digits, starting with 0." }
  }
}
```

`fieldErrors` uses the field names of the request, with a dot for a field inside another one, such
as `contact.email`. Its texts are shown to people beside the field.

| Code                | Status | When                                                                       |
| ------------------- | ------ | -------------------------------------------------------------------------- |
| `VALIDATION_FAILED` | 422    | A field is missing or wrong                                                |
| `NOT_SIGNED_IN`     | 401    | There is no session                                                        |
| `NOT_ALLOWED`       | 403    | The role, the owner or the moment is wrong                                 |
| `NOT_FOUND`         | 404    | It does not exist                                                          |
| `SEAT_TAKEN`        | 409    | Someone else holds or bought a seat. `fieldErrors.seatIds` names the seats |
| `SEAT_LIMIT`        | 422    | More than 10 seats                                                         |
| `HOLD_EXPIRED`      | 410    | The hold ended, or never existed                                           |
| `SHOWTIME_STARTED`  | 409    | The showing has started                                                    |
| `PROMO_INVALID`     | 422    | The promo code does not work for this booking                              |
| `POINTS_NOT_ENOUGH` | 422    | The member has fewer points                                                |
| `PAYMENT_FAILED`    | 402    | The provider refused before a payment page could be made                   |
| `SCHEDULE_CLASH`    | 409    | A showing overlaps another one or its cleaning time                        |
| `RATE_LIMITED`      | 429    | Too many tries                                                             |

## Rules the server must keep

1. **Seats.** Holding is all or nothing. Two people can never hold or buy the same seat for the
   same showing, also when both ask at the same moment.
2. **Holds.** The server sets `expiresAt`. The mock holds seats for 10 minutes.
3. **Totals.** Only the server works out money. `POST /bookings` calculates everything again and
   never trusts a total from the browser.
4. **Paying once.** `POST /bookings` needs an `Idempotency-Key` header. The same key always returns
   the same booking.
5. **Paying late.** When the provider reports a payment after the hold ended, and the seats are
   gone, the money goes back and the booking becomes `failed`.
6. **Return page.** `/book/return` only reads `GET /bookings/:reference`. The provider tells the
   server about the payment, not the browser. No card details pass through this API.
7. **Points.** 3 points for every whole Rs 100 on tickets and food, after a promo discount and
   before points are used. 1 point is worth Rs 1. A refund undoes both.
8. **Cleaning.** 20 minutes after every showing, in the same hall.

## Points to confirm

These parts go beyond the original brief, or read it in one of two possible ways.

- `durationMin`, `ageRating` and `director` of a movie can be missing. Two supplied movies have no
  known length, and TMDB often has no Sri Lankan rating.
- The order in rule 7 (points are counted before points are spent) follows the sample in the design:
  a Rs 4,150 booking earns 123 points although 200 points were spent on it.
- The brief did not describe the admin answers. The shapes here are proposals.
- The brief has no sign-in for staff. The mock treats a manager as signed in.
- `pickup` is missing when a booking has no food.
- The id of a giveaway is the id of its offer.
