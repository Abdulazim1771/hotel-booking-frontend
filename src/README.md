# Hotel Booking System React app

React 19 + TypeScript + Vite. It turns the [HTML prototype](../design/prototype/preview.html) into the guest site, booking flow and staff area described in the [shared project plan](../docs/project-plan.md) and the [design guide](../design/MASTER.md).

## Run it

```sh
cd src
npm install
cp .env.example .env.local   # optional: choose what the mock API serves
npm run dev                  # http://localhost:5173
```

`npm run dev` proxies `/api` to the Reservations API on `http://127.0.0.1:5080` (change it with `RESERVATIONS_API_URL`). Sign-in, bookings and staff endpoints still return 501 in the backend, so an in-browser mock serves them in development:

| `VITE_API_MOCKS` | Availability | Sign-in, bookings, staff |
| --- | --- | --- |
| `partial` (default in dev) | live backend | mock |
| `all` | mock | mock (no backend needed) |
| `off` (default in production builds) | live backend | live backend |

The mock keeps its demo data per browser tab and resets when the tab closes. Its contracts are **proposed**, not agreed with the backend: see `src/shared/api/proposed.ts`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with the API proxy and mocks |
| `npm run build` | Type check and production build |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Unit and flow tests (Vitest, Testing Library, MSW) |
| `npm run e2e` | Browser and accessibility tests (Playwright + axe), mocked API |
| `npm run api:types` | Regenerate `src/shared/api/schema.d.ts` from `openapi/reservations.json` |
| `npm run api:snapshot` | Download the backend's OpenAPI from a running Development backend, then regenerate types |

`openapi/reservations.json` is a hand-written snapshot of the implemented availability endpoint. Replace it with `npm run api:snapshot` the next time the backend runs locally.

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
    api/          typed client, generated schema, proposed contracts, errors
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
| `/sign-in?next=&as=` | Demo sign-in, returns to `next` | mock |
| `/book/review?room&checkIn&checkOut&guests` | Review, price change and sold-out handling | availability + mock booking write |
| `/book/confirmation/:reference` | Booking reference and stay | mock |
| `/my-bookings` | Bookings with cancel dialog | mock |
| `/staff/arrivals?date=` and `/staff/rates` | Staff dashboard | mock |

The brand colours in `tokens.css` are fixed: ivory `#FAF9F4`, charcoal `#1C2320` and deep green `#073D31`, with lime `#C8F745` for primary buttons only.
