# Hotel Booking System React app

React 19 + TypeScript + Vite. It turns the [HTML prototype](../design/prototype/preview.html) into the guest site, booking flow and staff area described in the [shared project plan](../docs/project-plan.md) and the [design guide](../design/MASTER.md).

## Run it

```sh
cd src
npm install
cp .env.example .env.local   # optional: choose what the mock API serves
npm run dev                  # http://localhost:5173
```

`npm run dev` proxies `/api` to the Reservations API on `http://127.0.0.1:5080` (change it with `RESERVATIONS_API_URL`). Start the backend with its seeded database first (see the backend README), then sign in with a development account: `guest@example.com` / `guest-password` or `staff@example.com` / `staff-password`. The session is an HttpOnly cookie on the same origin, which is why the app always calls `/api` through the proxy.

To run without the backend, set `VITE_API_MOCKS=all`: an in-browser mock then serves every `/api` route with the same accounts and contract. It keeps its demo data per browser tab and resets when the tab closes. Production builds never start the mock.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with the API proxy and mocks |
| `npm run build` | Type check and production build |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Unit and flow tests (Vitest, Testing Library, MSW) |
| `npm run e2e` | Browser and accessibility tests (Playwright + axe), mocked API |
| `E2E_LIVE=1 npm run e2e` | Sign-in, booking, cancellation and staff journeys against the running, seeded backend |
| `npm run api:types` | Regenerate `src/shared/api/schema.d.ts` from `openapi/reservations.json` |
| `npm run api:snapshot` | Download the backend's OpenAPI from a running Development backend, then regenerate types |

`openapi/reservations.json` is a snapshot of the backend's Development OpenAPI document, and every API call goes through the typed client generated from it. After a backend contract change, run `npm run api:snapshot` against a running backend and fix what the type check reports.

## Code layout

```
src/
  app/            router, layouts, header, query client
  pages/          route pages that compose features
  features/
    hotel/        hero and hotel introduction
    rooms/        room cards, results, room detail
    availability/ search rules, URL search, booking bar, availability query
    booking/      review, confirmation, price and sold-out conflicts, idempotency key
    account/      session, sign-in, route guard, My bookings and cancel
    staff/        arrivals and room rates
  shared/
    ui/           Button, Field, Dialog, StatusBadge, EmptyState, Table, ...
    api/          typed client, generated schema, errors and conflict codes
    lib/          dates, money, config
    styles/       Tailwind entry and brand tokens (tokens.css)
  content/        room and hotel copy and photos (demo content)
  mocks/          mock API handlers and demo data
  test/           test setup and whole-app flow tests
e2e/              Playwright specs
```

## Routes

| Route | Screen | Data |
| --- | --- | --- |
| `/` | Hero, booking bar, rooms, hotel intro | content |
| `/rooms?checkIn&checkOut&guests` | Search results with sold-out and empty states | `GET /api/availability` |
| `/rooms/:roomTypeId` | Room detail | content, availability after a search |
| `/sign-in?next=&as=` | Email and password sign-in, returns to `next` | `POST /api/auth/sign-in` |
| `/book/review?room&checkIn&checkOut&guests` | Review, price change and sold-out handling | availability + `POST /api/bookings` |
| `/book/confirmation/:reference` | Booking reference and stay | `GET /api/bookings/{reference}` |
| `/my-bookings` | Bookings with cancel dialog | `GET /api/bookings`, `POST /api/bookings/{reference}/cancel` |
| `/staff/arrivals?date=` and `/staff/rates` | Staff dashboard | `GET /api/staff/arrivals`, `GET`/`PUT /api/staff/rates` |

The brand colours in `tokens.css` are fixed: ivory `#FAF9F4`, charcoal `#1C2320` and deep green `#073D31`, with lime `#C8F745` for primary buttons only.
