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

## Browse

### GET /movies

Filters, all optional: `status`, `language`, `genre`, `origin` (`local` or `international`), `q`. Without `status`, ended movies are left out. Local means `originCountry` is `LK`.

```http
GET /api/v1/movies?origin=local
```

Answer (200):

```json
{
  "items": [
    {
      "id": "mov-eda-raa",
      "slug": "eda-raa",
      "title": "Eda Raa",
      "originalTitle": "එදා රෑ",
      "synopsis": "The life, the struggles and the songs of the singer Milton Mallawarachchi.",
      "genres": [
        "Drama",
        "Music"
      ],
      "language": "Sinhala",
      "subtitles": [],
      "durationMin": 140,
      "releaseDate": "2026-09-18",
      "originCountry": "LK",
      "status": "showing",
      "posterUrl": "/src/mocks/posters/eda-raa.jpg",
      "cast": [
        {
          "name": "Roshan Ravindra",
          "role": ""
        }
      ],
      "director": "Aruna Jayawardena",
      "featured": false
    }
  ],
  "page": 1,
  "pageSize": 2,
  "total": 2
}
```

### GET /movies/:slug

One movie.

Errors: `NOT_FOUND`.

```http
GET /api/v1/movies/eda-raa
```

Answer (200):

```json
{
  "id": "mov-eda-raa",
  "slug": "eda-raa",
  "title": "Eda Raa",
  "originalTitle": "එදා රෑ",
  "synopsis": "The life, the struggles and the songs of the singer Milton Mallawarachchi.",
  "genres": [
    "Drama",
    "Music"
  ],
  "language": "Sinhala",
  "subtitles": [],
  "durationMin": 140,
  "releaseDate": "2026-09-18",
  "originCountry": "LK",
  "status": "showing",
  "posterUrl": "/src/mocks/posters/eda-raa.jpg",
  "cast": [
    {
      "name": "Roshan Ravindra",
      "role": ""
    }
  ],
  "director": "Aruna Jayawardena",
  "featured": false
}
```

### GET /showtimes

Showings from the first to the last Colombo day, both included, in time order. `movieId` is optional. Started showings are included.

```http
GET /api/v1/showtimes?from=2026-12-29&to=2026-12-29
```

Answer (200):

```json
{
  "items": [
    {
      "id": "st-2026-12-29-0930",
      "movieId": "mov-eda-raa",
      "hallId": "hall-1",
      "startsAt": "2026-12-29T04:00:00.000Z",
      "endsAt": "2026-12-29T06:20:00.000Z",
      "format": "2D",
      "availability": "filling",
      "priceFrom": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "page": 1,
  "pageSize": 6,
  "total": 6
}
```

### GET /showtimes/:id

One showing. `endsAt` is the end of the movie, without cleaning.

Errors: `NOT_FOUND`.

```http
GET /api/v1/showtimes/st-2026-12-29-1940
```

Answer (200):

```json
{
  "id": "st-2026-12-29-1940",
  "movieId": "mov-jumanji",
  "hallId": "hall-1",
  "startsAt": "2026-12-29T14:10:00.000Z",
  "endsAt": "2026-12-29T16:16:00.000Z",
  "format": "2D",
  "availability": "filling",
  "priceFrom": {
    "amount": 120000,
    "currency": "LKR"
  }
}
```

### GET /showtimes/:id/seats

The seat map. The row nearest the screen comes first. `gapBefore` marks an aisle, and `accessible` a wheelchair space. The browser asks again every 15 seconds.

Errors: `NOT_FOUND`.

```http
GET /api/v1/showtimes/st-2026-12-29-1940/seats
```

Answer (200):

```json
{
  "showtimeId": "st-2026-12-29-1940",
  "rows": [
    {
      "label": "A",
      "seats": [
        {
          "id": "A1",
          "number": 1,
          "type": "standard",
          "status": "free",
          "accessible": true,
          "gapBefore": false
        }
      ]
    }
  ],
  "seatTypes": [
    {
      "type": "standard",
      "name": "Standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ]
}
```

### GET /halls

One hall for now.

```http
GET /api/v1/halls
```

Answer (200):

```json
{
  "items": [
    {
      "id": "hall-1",
      "name": "The hall",
      "description": "One hall. All stars.",
      "features": [
        "Screen width [00 m]",
        "Picture [Projector]",
        "Sound [Sound system]"
      ],
      "seatCount": 112,
      "accessibleSeatCount": 2,
      "photoUrl": "/src/assets/hall.jpg"
    }
  ],
  "page": 1,
  "pageSize": 1,
  "total": 1
}
```

### GET /offers

Offers that have not ended.

```http
GET /api/v1/offers
```

Answer (200):

```json
{
  "items": [
    {
      "id": "weekday-mornings",
      "title": "Weekday mornings",
      "valueLabel": "[X]% off tickets",
      "description": "Every show that starts before noon, Monday to Thursday.",
      "howItApplies": "Applied for you at checkout",
      "endsAt": "2027-03-31T18:29:00.000Z",
      "membersOnly": false
    }
  ],
  "page": 1,
  "pageSize": 6,
  "total": 6
}
```

### GET /food

Food that is sold online. `available` is false when it is sold out.

```http
GET /api/v1/food
```

Answer (200):

```json
{
  "items": [
    {
      "id": "salted-popcorn",
      "name": "Salted popcorn",
      "description": "Large tub, to share",
      "imageUrl": "/uploads/poster.png",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      },
      "category": "snack",
      "available": true
    }
  ],
  "page": 1,
  "pageSize": 6,
  "total": 6
}
```

### GET /pages/:slug

Slugs: `about`, `terms`, `privacy`, `refunds`. Plain text, never HTML.

Errors: `NOT_FOUND`.

```http
GET /api/v1/pages/refunds
```

Answer (200):

```json
{
  "slug": "refunds",
  "title": "Refunds",
  "updatedAt": "2026-12-28",
  "sections": [
    {
      "heading": "Change or cancel",
      "paragraphs": [
        "Up to [2 hours] before the movie, from My account. The refund goes back to the card you paid with."
      ]
    }
  ]
}
```

### POST /reminders

Asks for an SMS when tickets go on sale. Asking twice changes nothing.

Errors: `VALIDATION_FAILED`, `NOT_FOUND`, `RATE_LIMITED`.

```http
POST /api/v1/reminders
```

```json
{
  "movieId": "mov-narnia",
  "mobile": "+94770000001"
}
```

Returns nothing (204).

## Booking

### POST /holds

Holds seats for a short time.

Errors: `SEAT_TAKEN`, `SEAT_LIMIT`, `SHOWTIME_STARTED`, `NOT_FOUND`.

```http
POST /api/v1/holds
```

```json
{
  "showtimeId": "st-2026-12-29-1940",
  "seatIds": [
    "B8",
    "B11"
  ]
}
```

Answer (201):

```json
{
  "id": "hold-0000000c",
  "showtimeId": "st-2026-12-29-1940",
  "seatIds": [
    "B8",
    "B11"
  ],
  "expiresAt": "2026-12-28T04:40:00.000Z"
}
```

### GET /holds/:id

The hold, while it lasts.

Errors: `HOLD_EXPIRED`.

```http
GET /api/v1/holds/hold-0000000c
```

Answer (200):

```json
{
  "id": "hold-0000000c",
  "showtimeId": "st-2026-12-29-1940",
  "seatIds": [
    "B8",
    "B11"
  ],
  "expiresAt": "2026-12-28T04:40:00.000Z"
}
```

### POST /quotes

The price of a booking. `promoCode` and `pointsToUse` are optional. `discount` is a positive amount that is taken off. The mock knows one code, `TEST10`.

Errors: `HOLD_EXPIRED`, `PROMO_INVALID`, `POINTS_NOT_ENOUGH`, `NOT_SIGNED_IN`, `VALIDATION_FAILED`.

```http
POST /api/v1/quotes
```

```json
{
  "holdId": "hold-0000000c",
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1
    }
  ],
  "promoCode": "TEST10"
}
```

Answer (201):

```json
{
  "lines": [
    {
      "label": "Standard, B8, B11",
      "amount": {
        "amount": 240000,
        "currency": "LKR"
      }
    }
  ],
  "discount": {
    "amount": 32500,
    "currency": "LKR"
  },
  "pointsUsed": 0,
  "total": {
    "amount": 292500,
    "currency": "LKR"
  },
  "pointsEarned": 0
}
```

### POST /bookings

Makes a pending booking and a payment. The browser then goes to `paymentRedirectUrl`. `pickup` is `before` or `interval`.

Errors: The same as `/quotes`, and `PAYMENT_FAILED`.

```http
POST /api/v1/bookings
Idempotency-Key: 5f0c7a4e
```

```json
{
  "holdId": "hold-0000000c",
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1
    }
  ],
  "pickup": "before",
  "contact": {
    "name": "Nadeesha P.",
    "mobile": "+94770000001",
    "email": "nadeesha@example.com"
  }
}
```

Answer (201):

```json
{
  "reference": "YC4829",
  "accessToken": "00000010-0000-4000-8000-000000000000",
  "paymentRedirectUrl": "/test-payment/YC4829"
}
```

### GET /bookings/:reference

For the member who made it, or a guest with the token. `qrPayload` exists once it is paid.

Errors: `NOT_ALLOWED`, `NOT_FOUND`.

```http
GET /api/v1/bookings/YC4829
X-Booking-Token: 00000010-0000-4000-8000-000000000000
```

Answer (200):

```json
{
  "reference": "YC4829",
  "status": "paid",
  "showtime": {
    "id": "st-2026-12-29-1940",
    "movieId": "mov-jumanji",
    "hallId": "hall-1",
    "startsAt": "2026-12-29T14:10:00.000Z",
    "endsAt": "2026-12-29T16:16:00.000Z",
    "format": "2D",
    "availability": "filling",
    "priceFrom": {
      "amount": 120000,
      "currency": "LKR"
    }
  },
  "movie": {
    "id": "mov-jumanji",
    "slug": "jumanji-open-world",
    "title": "Jumanji: Open World",
    "synopsis": "Two worlds collide, and there is one last game to finish.",
    "genres": [
      "Adventure",
      "Comedy"
    ],
    "language": "English",
    "subtitles": [],
    "durationMin": 126,
    "releaseDate": "2026-12-25",
    "originCountry": "US",
    "status": "showing",
    "posterUrl": "/src/mocks/posters/jumanji.jpg",
    "cast": [
      {
        "name": "Dwayne Johnson",
        "role": ""
      }
    ],
    "director": "[Director]",
    "featured": false
  },
  "hall": {
    "id": "hall-1",
    "name": "The hall",
    "description": "One hall. All stars.",
    "features": [
      "Screen width [00 m]",
      "Picture [Projector]",
      "Sound [Sound system]"
    ],
    "seatCount": 112,
    "accessibleSeatCount": 2,
    "photoUrl": "/src/assets/hall.jpg"
  },
  "seats": [
    {
      "id": "B8",
      "type": "standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1,
      "name": "Salted popcorn",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      }
    }
  ],
  "pickup": "before",
  "total": {
    "amount": 325000,
    "currency": "LKR"
  },
  "qrPayload": "TEST:YC4829:00000010",
  "createdAt": "2026-12-28T04:30:00.000Z"
}
```

### POST /bookings/:reference/cancel

Cancels and refunds, up to [2 hours] before the movie.

Errors: `NOT_ALLOWED`, `NOT_FOUND`.

```http
POST /api/v1/bookings/YC4829/cancel
X-Booking-Token: 00000010-0000-4000-8000-000000000000
```

Answer (201):

```json
{
  "reference": "YC4829",
  "status": "cancelled",
  "showtime": {
    "id": "st-2026-12-29-1940",
    "movieId": "mov-jumanji",
    "hallId": "hall-1",
    "startsAt": "2026-12-29T14:10:00.000Z",
    "endsAt": "2026-12-29T16:16:00.000Z",
    "format": "2D",
    "availability": "filling",
    "priceFrom": {
      "amount": 120000,
      "currency": "LKR"
    }
  },
  "movie": {
    "id": "mov-jumanji",
    "slug": "jumanji-open-world",
    "title": "Jumanji: Open World",
    "synopsis": "Two worlds collide, and there is one last game to finish.",
    "genres": [
      "Adventure",
      "Comedy"
    ],
    "language": "English",
    "subtitles": [],
    "durationMin": 126,
    "releaseDate": "2026-12-25",
    "originCountry": "US",
    "status": "showing",
    "posterUrl": "/src/mocks/posters/jumanji.jpg",
    "cast": [
      {
        "name": "Dwayne Johnson",
        "role": ""
      }
    ],
    "director": "[Director]",
    "featured": false
  },
  "hall": {
    "id": "hall-1",
    "name": "The hall",
    "description": "One hall. All stars.",
    "features": [
      "Screen width [00 m]",
      "Picture [Projector]",
      "Sound [Sound system]"
    ],
    "seatCount": 112,
    "accessibleSeatCount": 2,
    "photoUrl": "/src/assets/hall.jpg"
  },
  "seats": [
    {
      "id": "B8",
      "type": "standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1,
      "name": "Salted popcorn",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      }
    }
  ],
  "pickup": "before",
  "total": {
    "amount": 325000,
    "currency": "LKR"
  },
  "createdAt": "2026-12-28T04:30:00.000Z"
}
```

### DELETE /holds/:id

Gives the seats back. Returns nothing.

```http
DELETE /api/v1/holds/hold-0000000c
```

Returns nothing (204).

## Sign-in and account

### POST /auth/code

Sends a 6-digit code by SMS. The answer is the same for known and new numbers.

Errors: `VALIDATION_FAILED`, `RATE_LIMITED`.

```http
POST /api/v1/auth/code
```

```json
{
  "mobile": "+94770000001"
}
```

Returns nothing (204).

### POST /auth/verify

Signs in, or joins when the number is new. Sets the session cookie. A new member has an empty name.

Errors: `VALIDATION_FAILED`, `RATE_LIMITED`.

```http
POST /api/v1/auth/verify
```

```json
{
  "mobile": "+94770000001",
  "code": "123456"
}
```

Answer (201):

```json
{
  "id": "mem-1",
  "name": "Nadeesha P.",
  "mobile": "+94770000001",
  "email": "nadeesha@example.com",
  "cardNumber": "0042 118",
  "points": 640,
  "notifyNewTickets": true
}
```

### GET /me

Member. The signed-in member.

Errors: `NOT_SIGNED_IN`.

```http
GET /api/v1/me
```

Answer (200):

```json
{
  "id": "mem-1",
  "name": "Nadeesha P.",
  "mobile": "+94770000001",
  "email": "nadeesha@example.com",
  "cardNumber": "0042 118",
  "points": 640,
  "notifyNewTickets": true
}
```

### PATCH /me

Member. Send only what changes: `name`, `email`, `birthday`, `notifyNewTickets`.

Errors: `NOT_SIGNED_IN`, `VALIDATION_FAILED`.

```http
PATCH /api/v1/me
```

```json
{
  "notifyNewTickets": false
}
```

Answer (200):

```json
{
  "id": "mem-1",
  "name": "Nadeesha P.",
  "mobile": "+94770000001",
  "email": "nadeesha@example.com",
  "cardNumber": "0042 118",
  "points": 640,
  "notifyNewTickets": false
}
```

### GET /me/bookings

Member. Newest showing first. Takes `page`.

Errors: `NOT_SIGNED_IN`.

```http
GET /api/v1/me/bookings
```

Answer (200):

```json
{
  "items": [
    {
      "reference": "YC4827",
      "status": "paid",
      "showtime": {
        "id": "st-2026-12-28-1940",
        "movieId": "mov-king",
        "hallId": "hall-1",
        "startsAt": "2026-12-28T14:10:00.000Z",
        "endsAt": "2026-12-28T17:27:00.000Z",
        "format": "2D",
        "availability": "filling",
        "priceFrom": {
          "amount": 120000,
          "currency": "LKR"
        }
      },
      "movie": {
        "id": "mov-king",
        "slug": "king",
        "title": "King",
        "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
        "genres": [
          "Action",
          "Thriller"
        ],
        "language": "Hindi",
        "subtitles": [],
        "durationMin": 197,
        "releaseDate": "2026-12-24",
        "originCountry": "IN",
        "status": "showing",
        "posterUrl": "/src/mocks/posters/king.jpg",
        "cast": [
          {
            "name": "Shah Rukh Khan",
            "role": ""
          }
        ],
        "director": "Siddharth Anand",
        "featured": true
      },
      "hall": {
        "id": "hall-1",
        "name": "The hall",
        "description": "One hall. All stars.",
        "features": [
          "Screen width [00 m]",
          "Picture [Projector]",
          "Sound [Sound system]"
        ],
        "seatCount": 112,
        "accessibleSeatCount": 2,
        "photoUrl": "/src/assets/hall.jpg"
      },
      "seats": [
        {
          "id": "F7",
          "type": "standard",
          "price": {
            "amount": 120000,
            "currency": "LKR"
          }
        }
      ],
      "food": [
        {
          "id": "salted-popcorn",
          "quantity": 1,
          "name": "Salted popcorn",
          "price": {
            "amount": 85000,
            "currency": "LKR"
          }
        }
      ],
      "pickup": "before",
      "total": {
        "amount": 415000,
        "currency": "LKR"
      },
      "qrPayload": "TEST:YC4827:sample-4",
      "createdAt": "2026-12-27T20:30:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 3
}
```

### GET /me/points

Member. Newest first. Takes `page`.

Errors: `NOT_SIGNED_IN`.

```http
GET /api/v1/me/points
```

Answer (200):

```json
{
  "items": [
    {
      "id": "mem-1-3",
      "description": "King",
      "date": "2026-12-27",
      "change": 123,
      "balance": 640
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 4
}
```

### POST /giveaways/:id/entries

Member. Entering twice changes nothing.

Errors: `NOT_SIGNED_IN`, `NOT_FOUND`.

```http
POST /api/v1/giveaways/win-ice-age-seats/entries
```

Returns nothing (204).

### POST /auth/sign-out

Ends the session.

```http
POST /api/v1/auth/sign-out
```

Returns nothing (204).

## Forms

### POST /contact

The contact form.

Errors: `VALIDATION_FAILED`, `RATE_LIMITED`.

```http
POST /api/v1/contact
```

```json
{
  "name": "Nadeesha P.",
  "mobile": "+94770000001",
  "email": "nadeesha@example.com",
  "message": "Is there parking?"
}
```

Returns nothing (204).

### POST /advertise

A request for advertising prices.

Errors: `VALIDATION_FAILED`, `RATE_LIMITED`.

```http
POST /api/v1/advertise
```

```json
{
  "name": "Nadeesha P.",
  "company": "Shop",
  "email": "nadeesha@example.com",
  "message": "A 30-second ad."
}
```

Returns nothing (204).

### POST /job-applications

A job application.

Errors: `VALIDATION_FAILED`, `RATE_LIMITED`.

```http
POST /api/v1/job-applications
```

```json
{
  "name": "Nadeesha P.",
  "mobile": "+94770000001",
  "email": "nadeesha@example.com",
  "job": "Front of house",
  "message": "I can start in January."
}
```

Returns nothing (204).

## Staff: today and schedule

### GET /admin/me

The signed-in staff member and their role.

```http
GET /api/v1/admin/me
```

Answer (200):

```json
{
  "id": "staff-1",
  "name": "Ishara F.",
  "role": "manager",
  "email": "ishara@example.com",
  "status": "active",
  "lastSignedInAt": "2026-12-28T04:30:00.000Z"
}
```

### GET /admin/today

Numbers for one day. `attention` holds data, not sentences: `refund_requests`, `low_stock` or `no_late_show`.

```http
GET /api/v1/admin/today?date=2026-12-28
```

Answer (200):

```json
{
  "date": "2026-12-28",
  "seatsSold": 329,
  "seatsTotal": 560,
  "ticketSales": {
    "amount": 43860000,
    "currency": "LKR"
  },
  "foodSales": {
    "amount": 10570000,
    "currency": "LKR"
  },
  "newMembers": 0,
  "showings": [
    {
      "showtime": {
        "id": "st-2026-12-28-0930",
        "movieId": "mov-jumanji",
        "hallId": "hall-1",
        "startsAt": "2026-12-28T04:00:00.000Z",
        "endsAt": "2026-12-28T06:06:00.000Z",
        "format": "2D",
        "availability": "available",
        "priceFrom": {
          "amount": 120000,
          "currency": "LKR"
        },
        "hallFreeAt": "2026-12-28T06:26:00.000Z",
        "prices": {
          "standard": {
            "amount": 120000,
            "currency": "LKR"
          },
          "premium": {
            "amount": 180000,
            "currency": "LKR"
          }
        },
        "seatsSold": 49,
        "seatsTotal": 112
      },
      "movie": {
        "id": "mov-jumanji",
        "title": "Jumanji: Open World",
        "posterUrl": "/src/mocks/posters/jumanji.jpg"
      },
      "sales": {
        "amount": 6420000,
        "currency": "LKR"
      }
    }
  ],
  "attention": [
    {
      "kind": "refund_requests",
      "count": 1,
      "oldestAt": "2026-12-27T08:30:00.000Z"
    }
  ]
}
```

### GET /admin/showtimes

The schedule. `hallFreeAt` is when cleaning ends.

```http
GET /api/v1/admin/showtimes?from=2026-12-29&to=2026-12-29
```

Answer (200):

```json
{
  "items": [
    {
      "id": "st-2026-12-29-0930",
      "movieId": "mov-eda-raa",
      "hallId": "hall-1",
      "startsAt": "2026-12-29T04:00:00.000Z",
      "endsAt": "2026-12-29T06:20:00.000Z",
      "format": "2D",
      "availability": "filling",
      "priceFrom": {
        "amount": 120000,
        "currency": "LKR"
      },
      "hallFreeAt": "2026-12-29T06:40:00.000Z",
      "prices": {
        "standard": {
          "amount": 120000,
          "currency": "LKR"
        },
        "premium": {
          "amount": 180000,
          "currency": "LKR"
        }
      },
      "seatsSold": 89,
      "seatsTotal": 112
    }
  ],
  "page": 1,
  "pageSize": 6,
  "total": 6
}
```

### POST /admin/showtimes

Adds a showing. The server works out the end from the length of the movie. A clash names the other showing in `fieldErrors.startsAt`.

Errors: `SCHEDULE_CLASH`, `VALIDATION_FAILED`, `NOT_FOUND`.

```http
POST /api/v1/admin/showtimes
```

```json
{
  "movieId": "mov-king",
  "hallId": "hall-1",
  "startsAt": "2027-01-08T04:00:00.000Z",
  "format": "2D",
  "prices": {
    "standard": {
      "amount": 120000,
      "currency": "LKR"
    },
    "premium": {
      "amount": 180000,
      "currency": "LKR"
    }
  }
}
```

Answer (201):

```json
{
  "id": "st-00000024",
  "movieId": "mov-king",
  "hallId": "hall-1",
  "startsAt": "2027-01-08T04:00:00.000Z",
  "endsAt": "2027-01-08T07:17:00.000Z",
  "format": "2D",
  "availability": "available",
  "priceFrom": {
    "amount": 120000,
    "currency": "LKR"
  },
  "hallFreeAt": "2027-01-08T07:37:00.000Z",
  "prices": {
    "standard": {
      "amount": 120000,
      "currency": "LKR"
    },
    "premium": {
      "amount": 180000,
      "currency": "LKR"
    }
  },
  "seatsSold": 0,
  "seatsTotal": 112
}
```

### PATCH /admin/showtimes/:id

Send only what changes.

Errors: `SCHEDULE_CLASH`, `VALIDATION_FAILED`, `NOT_FOUND`.

```http
PATCH /api/v1/admin/showtimes/st-00000024
```

```json
{
  "startsAt": "2027-01-08T05:00:00.000Z"
}
```

Answer (200):

```json
{
  "id": "st-00000024",
  "movieId": "mov-king",
  "hallId": "hall-1",
  "startsAt": "2027-01-08T05:00:00.000Z",
  "endsAt": "2027-01-08T08:17:00.000Z",
  "format": "2D",
  "availability": "available",
  "priceFrom": {
    "amount": 120000,
    "currency": "LKR"
  },
  "hallFreeAt": "2027-01-08T08:37:00.000Z",
  "prices": {
    "standard": {
      "amount": 120000,
      "currency": "LKR"
    },
    "premium": {
      "amount": 180000,
      "currency": "LKR"
    }
  },
  "seatsSold": 0,
  "seatsTotal": 112
}
```

### DELETE /admin/showtimes/:id

Removes a showing and refunds everyone who has a ticket.

Errors: `NOT_FOUND`.

```http
DELETE /api/v1/admin/showtimes/st-00000024
```

Answer (200):

```json
{
  "refundedBookings": 0
}
```

### POST /admin/showtimes/copy-week

Copies seven days to the week after. Showings that would clash are skipped.

```http
POST /api/v1/admin/showtimes/copy-week
```

```json
{
  "from": "2026-12-28"
}
```

Answer (201):

```json
{
  "created": 37,
  "skipped": 0
}
```

## Staff: movies

### GET /admin/movies

All movies, ended ones included, with `showingsThisWeek`.

```http
GET /api/v1/admin/movies
```

Answer (200):

```json
{
  "items": [
    {
      "id": "mov-avengers",
      "slug": "avengers-doomsday",
      "title": "Avengers: Doomsday",
      "synopsis": "Heroes from three different worlds are thrown together to face Doctor Doom. None of them can stop him alone.",
      "genres": [
        "Action",
        "Adventure"
      ],
      "language": "English",
      "subtitles": [],
      "durationMin": 150,
      "releaseDate": "2026-12-18",
      "originCountry": "US",
      "status": "showing",
      "posterUrl": "/src/mocks/posters/avengers.jpg",
      "cast": [
        {
          "name": "Robert Downey Jr.",
          "role": ""
        }
      ],
      "director": "Anthony and Joe Russo",
      "featured": true,
      "showingsThisWeek": 8
    }
  ],
  "page": 1,
  "pageSize": 7,
  "total": 7
}
```

### POST /admin/movies

Adds a movie. The server makes `id` and a unique `slug`.

Errors: `VALIDATION_FAILED`.

```http
POST /api/v1/admin/movies
```

```json
{
  "title": "New movie",
  "synopsis": "A story.",
  "genres": [
    "Drama"
  ],
  "language": "Tamil",
  "subtitles": [
    "English"
  ],
  "durationMin": 120,
  "releaseDate": "2027-01-15",
  "originCountry": "LK",
  "status": "coming_soon",
  "cast": [
    {
      "name": "An Actor",
      "role": "Lead"
    }
  ],
  "featured": false
}
```

Answer (201):

```json
{
  "title": "New movie",
  "synopsis": "A story.",
  "genres": [
    "Drama"
  ],
  "language": "Tamil",
  "subtitles": [
    "English"
  ],
  "durationMin": 120,
  "releaseDate": "2027-01-15",
  "originCountry": "LK",
  "status": "coming_soon",
  "cast": [
    {
      "name": "An Actor",
      "role": "Lead"
    }
  ],
  "featured": false,
  "id": "mov-0000004f",
  "slug": "new-movie",
  "showingsThisWeek": 0
}
```

### PATCH /admin/movies/:id

Send only what changes.

Errors: `VALIDATION_FAILED`, `NOT_FOUND`.

```http
PATCH /api/v1/admin/movies/mov-0000004f
```

```json
{
  "featured": true
}
```

Answer (200):

```json
{
  "title": "New movie",
  "synopsis": "A story.",
  "genres": [
    "Drama"
  ],
  "language": "Tamil",
  "subtitles": [
    "English"
  ],
  "durationMin": 120,
  "releaseDate": "2027-01-15",
  "originCountry": "LK",
  "status": "coming_soon",
  "cast": [
    {
      "name": "An Actor",
      "role": "Lead"
    }
  ],
  "featured": true,
  "id": "mov-0000004f",
  "slug": "new-movie",
  "showingsThisWeek": 0
}
```

### POST /admin/uploads

One picture as `multipart/form-data`, in the field `file`. Put the returned address in `posterUrl` or `backdropUrl`. Check the real type and size on the server.

Errors: `VALIDATION_FAILED`.

```http
POST /api/v1/admin/uploads
```

Answer (201):

```json
{
  "url": "/uploads/poster.png"
}
```

## Staff: bookings

### GET /admin/bookings

`q` searches reference, name and mobile. `date` is the day of the showing. `status` also takes `checked_in` and `refund_requested`. Takes `page`.

```http
GET /api/v1/admin/bookings?q=nadeesha&date=2026-12-28
```

Answer (200):

```json
{
  "items": [
    {
      "reference": "YC4827",
      "status": "paid",
      "showtime": {
        "id": "st-2026-12-28-1940",
        "movieId": "mov-king",
        "hallId": "hall-1",
        "startsAt": "2026-12-28T14:10:00.000Z",
        "endsAt": "2026-12-28T17:27:00.000Z",
        "format": "2D",
        "availability": "filling",
        "priceFrom": {
          "amount": 120000,
          "currency": "LKR"
        }
      },
      "movie": {
        "id": "mov-king",
        "slug": "king",
        "title": "King",
        "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
        "genres": [
          "Action",
          "Thriller"
        ],
        "language": "Hindi",
        "subtitles": [],
        "durationMin": 197,
        "releaseDate": "2026-12-24",
        "originCountry": "IN",
        "status": "showing",
        "posterUrl": "/src/mocks/posters/king.jpg",
        "cast": [
          {
            "name": "Shah Rukh Khan",
            "role": ""
          }
        ],
        "director": "Siddharth Anand",
        "featured": true
      },
      "hall": {
        "id": "hall-1",
        "name": "The hall",
        "description": "One hall. All stars.",
        "features": [
          "Screen width [00 m]",
          "Picture [Projector]",
          "Sound [Sound system]"
        ],
        "seatCount": 112,
        "accessibleSeatCount": 2,
        "photoUrl": "/src/assets/hall.jpg"
      },
      "seats": [
        {
          "id": "F7",
          "type": "standard",
          "price": {
            "amount": 120000,
            "currency": "LKR"
          }
        }
      ],
      "food": [
        {
          "id": "salted-popcorn",
          "quantity": 1,
          "name": "Salted popcorn",
          "price": {
            "amount": 85000,
            "currency": "LKR"
          }
        }
      ],
      "pickup": "before",
      "total": {
        "amount": 415000,
        "currency": "LKR"
      },
      "qrPayload": "TEST:YC4827:sample-4",
      "createdAt": "2026-12-27T20:30:00.000Z",
      "contact": {
        "name": "Nadeesha P.",
        "mobile": "+94770000001",
        "email": "nadeesha@example.com"
      },
      "isMember": true
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

### GET /admin/bookings/:reference

One booking.

Errors: `NOT_FOUND`.

```http
GET /api/v1/admin/bookings/YC4827
```

Answer (200):

```json
{
  "reference": "YC4827",
  "status": "paid",
  "showtime": {
    "id": "st-2026-12-28-1940",
    "movieId": "mov-king",
    "hallId": "hall-1",
    "startsAt": "2026-12-28T14:10:00.000Z",
    "endsAt": "2026-12-28T17:27:00.000Z",
    "format": "2D",
    "availability": "filling",
    "priceFrom": {
      "amount": 120000,
      "currency": "LKR"
    }
  },
  "movie": {
    "id": "mov-king",
    "slug": "king",
    "title": "King",
    "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
    "genres": [
      "Action",
      "Thriller"
    ],
    "language": "Hindi",
    "subtitles": [],
    "durationMin": 197,
    "releaseDate": "2026-12-24",
    "originCountry": "IN",
    "status": "showing",
    "posterUrl": "/src/mocks/posters/king.jpg",
    "cast": [
      {
        "name": "Shah Rukh Khan",
        "role": ""
      }
    ],
    "director": "Siddharth Anand",
    "featured": true
  },
  "hall": {
    "id": "hall-1",
    "name": "The hall",
    "description": "One hall. All stars.",
    "features": [
      "Screen width [00 m]",
      "Picture [Projector]",
      "Sound [Sound system]"
    ],
    "seatCount": 112,
    "accessibleSeatCount": 2,
    "photoUrl": "/src/assets/hall.jpg"
  },
  "seats": [
    {
      "id": "F7",
      "type": "standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1,
      "name": "Salted popcorn",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      }
    }
  ],
  "pickup": "before",
  "total": {
    "amount": 415000,
    "currency": "LKR"
  },
  "qrPayload": "TEST:YC4827:sample-4",
  "createdAt": "2026-12-27T20:30:00.000Z",
  "contact": {
    "name": "Nadeesha P.",
    "mobile": "+94770000001",
    "email": "nadeesha@example.com"
  },
  "isMember": true
}
```

### POST /admin/bookings/:reference/check-in

Lets the whole booking in, once.

Errors: `NOT_ALLOWED`, `NOT_FOUND`.

```http
POST /api/v1/admin/bookings/YC4827/check-in
```

Answer (201):

```json
{
  "reference": "YC4827",
  "status": "paid",
  "showtime": {
    "id": "st-2026-12-28-1940",
    "movieId": "mov-king",
    "hallId": "hall-1",
    "startsAt": "2026-12-28T14:10:00.000Z",
    "endsAt": "2026-12-28T17:27:00.000Z",
    "format": "2D",
    "availability": "filling",
    "priceFrom": {
      "amount": 120000,
      "currency": "LKR"
    }
  },
  "movie": {
    "id": "mov-king",
    "slug": "king",
    "title": "King",
    "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
    "genres": [
      "Action",
      "Thriller"
    ],
    "language": "Hindi",
    "subtitles": [],
    "durationMin": 197,
    "releaseDate": "2026-12-24",
    "originCountry": "IN",
    "status": "showing",
    "posterUrl": "/src/mocks/posters/king.jpg",
    "cast": [
      {
        "name": "Shah Rukh Khan",
        "role": ""
      }
    ],
    "director": "Siddharth Anand",
    "featured": true
  },
  "hall": {
    "id": "hall-1",
    "name": "The hall",
    "description": "One hall. All stars.",
    "features": [
      "Screen width [00 m]",
      "Picture [Projector]",
      "Sound [Sound system]"
    ],
    "seatCount": 112,
    "accessibleSeatCount": 2,
    "photoUrl": "/src/assets/hall.jpg"
  },
  "seats": [
    {
      "id": "F7",
      "type": "standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1,
      "name": "Salted popcorn",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      }
    }
  ],
  "pickup": "before",
  "total": {
    "amount": 415000,
    "currency": "LKR"
  },
  "qrPayload": "TEST:YC4827:sample-4",
  "createdAt": "2026-12-27T20:30:00.000Z",
  "contact": {
    "name": "Nadeesha P.",
    "mobile": "+94770000001",
    "email": "nadeesha@example.com"
  },
  "isMember": true,
  "checkedInAt": "2026-12-28T04:30:00.000Z"
}
```

### POST /admin/bookings/:reference/move-seats

Moves the booking to the same number of other seats. The price stays the same.

Errors: `SEAT_TAKEN`, `VALIDATION_FAILED`, `NOT_ALLOWED`.

```http
POST /api/v1/admin/bookings/YC4827/move-seats
```

```json
{
  "seatIds": [
    "F7",
    "F8"
  ]
}
```

Answer (201):

```json
{
  "reference": "YC4827",
  "status": "paid",
  "showtime": {
    "id": "st-2026-12-28-1940",
    "movieId": "mov-king",
    "hallId": "hall-1",
    "startsAt": "2026-12-28T14:10:00.000Z",
    "endsAt": "2026-12-28T17:27:00.000Z",
    "format": "2D",
    "availability": "filling",
    "priceFrom": {
      "amount": 120000,
      "currency": "LKR"
    }
  },
  "movie": {
    "id": "mov-king",
    "slug": "king",
    "title": "King",
    "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
    "genres": [
      "Action",
      "Thriller"
    ],
    "language": "Hindi",
    "subtitles": [],
    "durationMin": 197,
    "releaseDate": "2026-12-24",
    "originCountry": "IN",
    "status": "showing",
    "posterUrl": "/src/mocks/posters/king.jpg",
    "cast": [
      {
        "name": "Shah Rukh Khan",
        "role": ""
      }
    ],
    "director": "Siddharth Anand",
    "featured": true
  },
  "hall": {
    "id": "hall-1",
    "name": "The hall",
    "description": "One hall. All stars.",
    "features": [
      "Screen width [00 m]",
      "Picture [Projector]",
      "Sound [Sound system]"
    ],
    "seatCount": 112,
    "accessibleSeatCount": 2,
    "photoUrl": "/src/assets/hall.jpg"
  },
  "seats": [
    {
      "id": "F7",
      "type": "standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1,
      "name": "Salted popcorn",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      }
    }
  ],
  "pickup": "before",
  "total": {
    "amount": 415000,
    "currency": "LKR"
  },
  "qrPayload": "TEST:YC4827:sample-4",
  "createdAt": "2026-12-27T20:30:00.000Z",
  "contact": {
    "name": "Nadeesha P.",
    "mobile": "+94770000001",
    "email": "nadeesha@example.com"
  },
  "isMember": true,
  "checkedInAt": "2026-12-28T04:30:00.000Z"
}
```

### POST /admin/bookings/:reference/refund

Refunds the whole booking and frees the seats.

Errors: `NOT_ALLOWED`, `NOT_FOUND`.

```http
POST /api/v1/admin/bookings/YC4827/refund
```

Answer (201):

```json
{
  "reference": "YC4827",
  "status": "refunded",
  "showtime": {
    "id": "st-2026-12-28-1940",
    "movieId": "mov-king",
    "hallId": "hall-1",
    "startsAt": "2026-12-28T14:10:00.000Z",
    "endsAt": "2026-12-28T17:27:00.000Z",
    "format": "2D",
    "availability": "filling",
    "priceFrom": {
      "amount": 120000,
      "currency": "LKR"
    }
  },
  "movie": {
    "id": "mov-king",
    "slug": "king",
    "title": "King",
    "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
    "genres": [
      "Action",
      "Thriller"
    ],
    "language": "Hindi",
    "subtitles": [],
    "durationMin": 197,
    "releaseDate": "2026-12-24",
    "originCountry": "IN",
    "status": "showing",
    "posterUrl": "/src/mocks/posters/king.jpg",
    "cast": [
      {
        "name": "Shah Rukh Khan",
        "role": ""
      }
    ],
    "director": "Siddharth Anand",
    "featured": true
  },
  "hall": {
    "id": "hall-1",
    "name": "The hall",
    "description": "One hall. All stars.",
    "features": [
      "Screen width [00 m]",
      "Picture [Projector]",
      "Sound [Sound system]"
    ],
    "seatCount": 112,
    "accessibleSeatCount": 2,
    "photoUrl": "/src/assets/hall.jpg"
  },
  "seats": [
    {
      "id": "F7",
      "type": "standard",
      "price": {
        "amount": 120000,
        "currency": "LKR"
      }
    }
  ],
  "food": [
    {
      "id": "salted-popcorn",
      "quantity": 1,
      "name": "Salted popcorn",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      }
    }
  ],
  "pickup": "before",
  "total": {
    "amount": 415000,
    "currency": "LKR"
  },
  "createdAt": "2026-12-27T20:30:00.000Z",
  "contact": {
    "name": "Nadeesha P.",
    "mobile": "+94770000001",
    "email": "nadeesha@example.com"
  },
  "isMember": true,
  "checkedInAt": "2026-12-28T04:30:00.000Z"
}
```

## Staff: food and offers

### GET /admin/food

`stock` is null when there is no limit. `soldAt` is `online`, `counter` or `both`.

```http
GET /api/v1/admin/food
```

Answer (200):

```json
{
  "items": [
    {
      "id": "salted-popcorn",
      "name": "Salted popcorn",
      "description": "Large tub, to share",
      "imageUrl": "/uploads/poster.png",
      "price": {
        "amount": 85000,
        "currency": "LKR"
      },
      "category": "snack",
      "stock": 121,
      "soldAt": "both",
      "available": true
    }
  ],
  "page": 1,
  "pageSize": 6,
  "total": 6
}
```

### POST /admin/food

Adds an item. `available` in the answer is worked out from `onSale` and the stock.

Errors: `VALIDATION_FAILED`.

```http
POST /api/v1/admin/food
```

```json
{
  "name": "Tea",
  "description": "With milk",
  "price": {
    "amount": 30000,
    "currency": "LKR"
  },
  "category": "drink",
  "stock": 50,
  "soldAt": "both",
  "onSale": true
}
```

Answer (201):

```json
{
  "name": "Tea",
  "description": "With milk",
  "price": {
    "amount": 30000,
    "currency": "LKR"
  },
  "category": "drink",
  "stock": 50,
  "soldAt": "both",
  "id": "food-0000005a",
  "available": true
}
```

### PATCH /admin/food/:id

Send only what changes.

Errors: `VALIDATION_FAILED`, `NOT_FOUND`.

```http
PATCH /api/v1/admin/food/food-0000005a
```

```json
{
  "stock": 0
}
```

Answer (200):

```json
{
  "name": "Tea",
  "description": "With milk",
  "price": {
    "amount": 30000,
    "currency": "LKR"
  },
  "category": "drink",
  "stock": 0,
  "soldAt": "both",
  "id": "food-0000005a",
  "available": false
}
```

### GET /admin/offers

`state` comes from the dates: `scheduled`, `live` or `ended`.

```http
GET /api/v1/admin/offers
```

Answer (200):

```json
{
  "items": [
    {
      "id": "weekday-mornings",
      "title": "Weekday mornings",
      "valueLabel": "[X]% off tickets",
      "description": "Every show that starts before noon, Monday to Thursday.",
      "howItApplies": "Applied for you at checkout",
      "endsAt": "2027-03-31T18:29:00.000Z",
      "membersOnly": false,
      "timesUsed": 212,
      "state": "live"
    }
  ],
  "page": 1,
  "pageSize": 6,
  "total": 6
}
```

### POST /admin/offers

Adds an offer.

Errors: `VALIDATION_FAILED`.

```http
POST /api/v1/admin/offers
```

```json
{
  "title": "Early bird",
  "description": "Before 10 am.",
  "valueLabel": "Rs 200 off",
  "howItApplies": "Applied for you at checkout",
  "startsAt": "2027-01-31T18:30:00.000Z",
  "membersOnly": false
}
```

Answer (201):

```json
{
  "title": "Early bird",
  "description": "Before 10 am.",
  "valueLabel": "Rs 200 off",
  "howItApplies": "Applied for you at checkout",
  "startsAt": "2027-01-31T18:30:00.000Z",
  "membersOnly": false,
  "id": "offer-0000005e",
  "timesUsed": 0,
  "state": "scheduled"
}
```

### PATCH /admin/offers/:id

Send only what changes. To end an offer now, set `endsAt` to this moment.

Errors: `VALIDATION_FAILED`, `NOT_FOUND`.

```http
PATCH /api/v1/admin/offers/offer-0000005e
```

```json
{
  "endsAt": "2027-03-31T18:29:00.000Z"
}
```

Answer (200):

```json
{
  "title": "Early bird",
  "description": "Before 10 am.",
  "valueLabel": "Rs 200 off",
  "howItApplies": "Applied for you at checkout",
  "startsAt": "2027-01-31T18:30:00.000Z",
  "membersOnly": false,
  "id": "offer-0000005e",
  "timesUsed": 0,
  "endsAt": "2027-03-31T18:29:00.000Z",
  "state": "scheduled"
}
```

## Staff: members and staff access

### GET /admin/members

`q` searches name, mobile and card number. Takes `page`.

```http
GET /api/v1/admin/members?q=ruwan
```

Answer (200):

```json
{
  "items": [
    {
      "id": "mem-2",
      "name": "Ruwan S.",
      "mobile": "+94770000002",
      "email": "ruwan@example.com",
      "cardNumber": "0042 093",
      "points": 1180,
      "notifyNewTickets": false,
      "joinedAt": "2026-10-28",
      "visits": 6
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

### GET /admin/members/:id

One member with their bookings and points history.

Errors: `NOT_FOUND`.

```http
GET /api/v1/admin/members/mem-2
```

Answer (200):

```json
{
  "id": "mem-2",
  "name": "Ruwan S.",
  "mobile": "+94770000002",
  "email": "ruwan@example.com",
  "cardNumber": "0042 093",
  "points": 1180,
  "notifyNewTickets": false,
  "joinedAt": "2026-10-28",
  "visits": 6,
  "bookings": [
    {
      "reference": "YC4826",
      "status": "paid",
      "showtime": {
        "id": "st-2026-12-28-1940",
        "movieId": "mov-king",
        "hallId": "hall-1",
        "startsAt": "2026-12-28T14:10:00.000Z",
        "endsAt": "2026-12-28T17:27:00.000Z",
        "format": "2D",
        "availability": "filling",
        "priceFrom": {
          "amount": 120000,
          "currency": "LKR"
        }
      },
      "movie": {
        "id": "mov-king",
        "slug": "king",
        "title": "King",
        "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
        "genres": [
          "Action",
          "Thriller"
        ],
        "language": "Hindi",
        "subtitles": [],
        "durationMin": 197,
        "releaseDate": "2026-12-24",
        "originCountry": "IN",
        "status": "showing",
        "posterUrl": "/src/mocks/posters/king.jpg",
        "cast": [
          {
            "name": "Shah Rukh Khan",
            "role": ""
          }
        ],
        "director": "Siddharth Anand",
        "featured": true
      },
      "hall": {
        "id": "hall-1",
        "name": "The hall",
        "description": "One hall. All stars.",
        "features": [
          "Screen width [00 m]",
          "Picture [Projector]",
          "Sound [Sound system]"
        ],
        "seatCount": 112,
        "accessibleSeatCount": 2,
        "photoUrl": "/src/assets/hall.jpg"
      },
      "seats": [
        {
          "id": "G3",
          "type": "premium",
          "price": {
            "amount": 180000,
            "currency": "LKR"
          }
        }
      ],
      "food": [],
      "total": {
        "amount": 360000,
        "currency": "LKR"
      },
      "qrPayload": "TEST:YC4826:sample-4",
      "createdAt": "2026-12-27T20:30:00.000Z"
    }
  ],
  "pointsHistory": [
    {
      "id": "mem-2-1",
      "description": "King",
      "date": "2026-12-27",
      "change": 108,
      "balance": 1180
    }
  ]
}
```

### POST /admin/members/:id/points

Adds points, or takes them away with a number below zero. The reason is required. Keep who did it and when.

Errors: `VALIDATION_FAILED`, `POINTS_NOT_ENOUGH`.

```http
POST /api/v1/admin/members/mem-2/points
```

```json
{
  "change": 50,
  "reason": "Sorry for the late start"
}
```

Answer (201):

```json
{
  "id": "mem-2",
  "name": "Ruwan S.",
  "mobile": "+94770000002",
  "email": "ruwan@example.com",
  "cardNumber": "0042 093",
  "points": 1230,
  "notifyNewTickets": false,
  "joinedAt": "2026-10-28",
  "visits": 6,
  "bookings": [
    {
      "reference": "YC4826",
      "status": "paid",
      "showtime": {
        "id": "st-2026-12-28-1940",
        "movieId": "mov-king",
        "hallId": "hall-1",
        "startsAt": "2026-12-28T14:10:00.000Z",
        "endsAt": "2026-12-28T17:27:00.000Z",
        "format": "2D",
        "availability": "filling",
        "priceFrom": {
          "amount": 120000,
          "currency": "LKR"
        }
      },
      "movie": {
        "id": "mov-king",
        "slug": "king",
        "title": "King",
        "synopsis": "A ruthless assassin trains a young woman who wants revenge for the death of her parents.",
        "genres": [
          "Action",
          "Thriller"
        ],
        "language": "Hindi",
        "subtitles": [],
        "durationMin": 197,
        "releaseDate": "2026-12-24",
        "originCountry": "IN",
        "status": "showing",
        "posterUrl": "/src/mocks/posters/king.jpg",
        "cast": [
          {
            "name": "Shah Rukh Khan",
            "role": ""
          }
        ],
        "director": "Siddharth Anand",
        "featured": true
      },
      "hall": {
        "id": "hall-1",
        "name": "The hall",
        "description": "One hall. All stars.",
        "features": [
          "Screen width [00 m]",
          "Picture [Projector]",
          "Sound [Sound system]"
        ],
        "seatCount": 112,
        "accessibleSeatCount": 2,
        "photoUrl": "/src/assets/hall.jpg"
      },
      "seats": [
        {
          "id": "G3",
          "type": "premium",
          "price": {
            "amount": 180000,
            "currency": "LKR"
          }
        }
      ],
      "food": [],
      "total": {
        "amount": 360000,
        "currency": "LKR"
      },
      "qrPayload": "TEST:YC4826:sample-4",
      "createdAt": "2026-12-27T20:30:00.000Z"
    }
  ],
  "pointsHistory": [
    {
      "id": "pts-00000063",
      "description": "Sorry for the late start",
      "date": "2026-12-28",
      "change": 50,
      "balance": 1230
    }
  ]
}
```

### GET /admin/staff

`status` is `active`, `invited` or `disabled`.

```http
GET /api/v1/admin/staff
```

Answer (200):

```json
{
  "items": [
    {
      "id": "staff-1",
      "name": "Ishara F.",
      "role": "manager",
      "email": "ishara@example.com",
      "status": "active",
      "lastSignedInAt": "2026-12-28T04:30:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 5,
  "total": 5
}
```

### POST /admin/staff/invitations

Sends an invitation.

Errors: `VALIDATION_FAILED`.

```http
POST /api/v1/admin/staff/invitations
```

```json
{
  "name": "New Person",
  "email": "new@example.com",
  "role": "kitchen"
}
```

Answer (201):

```json
{
  "name": "New Person",
  "email": "new@example.com",
  "role": "kitchen",
  "id": "staff-00000066",
  "status": "invited"
}
```

### PATCH /admin/staff/:id

Changes `role` or `status`. The last active manager cannot be changed.

Errors: `NOT_ALLOWED`, `NOT_FOUND`.

```http
PATCH /api/v1/admin/staff/staff-00000066
```

```json
{
  "role": "box_office"
}
```

Answer (200):

```json
{
  "name": "New Person",
  "email": "new@example.com",
  "role": "box_office",
  "id": "staff-00000066",
  "status": "invited"
}
```

In the examples, lists of objects are cut to one item.
