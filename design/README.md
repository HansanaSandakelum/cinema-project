# Design reference

Approved design for the cinema website. Use these files for exact copy, spacing, sizes and colours. They are not app code, so never import them.

`{{ name }}`, `<sc-for>` and `<sc-if>` are the design tool's data, loop and condition syntax. `<dc-import name="Poster">` places a shared component. The files need the design tool to display, so open the design canvas to see them.

## Website (1440 wide, fluid)

| File | Route |
|---|---|
| Main | `/` |
| Movies | `/movies` |
| Movie | `/movies/:slug` |
| Experiences | `/hall` (one hall, so the page is called "The hall") |
| Booking | `/book/:showtimeId/seats` (this file also holds the food, payment and ticket steps) |
| BookingFood | `/book/:showtimeId/food` (opens Booking at the food step) |
| BookingPay | `/book/:showtimeId/payment` (opens Booking at the payment step) |
| BookingDone | `/tickets/:reference` (opens Booking at the ticket step) |
| Offers | `/offers` |
| Rewards | `/rewards` |
| SignIn | `/sign-in` |
| Account | `/account/tickets`, `/account/points`, `/account/details` |
| Visit | `/visit` |
| Company | `/about`, `/careers`, `/advertise` |

## Phone (390 x 844)

PhoneHome, PhoneMovie, PhoneSeats, PhoneFood, PhonePay, PhoneTicket, PhoneAccount show the same routes below 640px.

## Staff admin (1440 wide)

| File | Route |
|---|---|
| AdminToday | `/admin` |
| AdminSchedule | `/admin/schedule` |
| AdminFilms | `/admin/movies` |
| AdminBookings | `/admin/bookings` |
| AdminFood | `/admin/food` |
| AdminOffers | `/admin/offers` |
| AdminMembers | `/admin/members` |
| AdminStaff | `/admin/staff` |

## Shared

| File | What it is |
|---|---|
| System | Colours, type, motion, buttons and seats |
| SiteHeader | The top bar of the website |
| SiteFooter | The footer line on scrolling pages |
| Poster | One movie strip: grey, then full colour when it is selected. The real posters are in `posters/` |
| AdminNav | The staff admin menu |

Addresses that start with `/_blob/` are private to the design tool. Use the files in `posters/` and `hall.jpg` instead:

| Address ends with | File |
|---|---|
| 404ca65b... | posters/avengers.jpg |
| a2587010... | posters/jumanji.jpg |
| 3b257657... | posters/king.jpg |
| 2011a2f7... | posters/eda-raa.jpg |
| 0cc82fb9... | posters/sokari.jpg |
| a973e984... | posters/ice-age.jpg |
| 53b88b87... | posters/narnia.jpg |
| 1cf8ce3f... | hall.jpg |

The seven movies are real. Showtimes, prices, people and sales figures are samples. Text in [brackets] is waiting for real details. Real movies for the test site come from TMDB, as section 9 of the master prompt explains.
