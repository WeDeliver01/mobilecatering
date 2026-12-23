# Mobile Catering Trailers - Booking & Operations

The website, booking and operations app for Mobile Catering Trailers, the trading name of MOSSANNAH
(event equipment hire across Gauteng). Live at https://catertrailers.co.za.
It runs fully on your machine with no external accounts, then ports to hosting with a single driver swap.

## What runs

- Marketing site: home (`/`), `/about`, `/gallery`.
- Booking (`/book`, or `/book?unit=fridge` to preselect): pick equipment and dates, see live availability
  and an estimate, then either save a quote or review the exact price and agree to the terms to book.
- Policies (`/legal`): terms of hire, cancellations and refunds, privacy (POPIA), cookies and PAIA manual.
- Admin dashboard (`/admin`): overview stats, next deliveries, fleet utilisation, a searchable and
  filterable booking register with status controls, and an asset manager with editable rates and counts.
- Operations (`/admin/operations`): payment requests, delivery schedule, and post-payment invoices.
- Quote reopen (`/quote/<CODE>`): open a saved quote and convert it to a booking.

The availability engine, pricing, quotes, and admin edits are all real and backed by a database.

## Policies

Default wording lives in `src/lib/policies.ts` and is copied into the database once. After that,
Admin > Settings is the source of truth and code changes do not overwrite it. Text supports `## ` headings,
`- ` bullets, `! ` highlighted clauses and `{{tokens}}` filled from business details and live prices; a line
is hidden while its token has no value. The exact terms a customer agreed to are stored with each booking.

## Payment handoff

A booking stays `pending` until payment is confirmed: by a BobPay or Yoco webhook
(`/api/payments/webhook/bobpay`, `/api/payments/webhook/yoco`), or by an admin marking a bank transfer as
paid. Do not treat a browser return from a payment page as proof of payment, and do not enable a gateway in
production without its webhook secret, because unsigned notifications are accepted when it is missing.

## Requirements

- Node.js 18.18+ (Node 20 or 22 recommended)
- npm

No compiler, Docker, or cloud account needed. The local database is PGlite, an embedded Postgres that
ships as a normal npm package and stores its data in `./data/pg`.

## Run it

```bash
cd mossannah
npm install
npm run dev
```

Then open http://localhost:3000

On first run the database creates its tables and seeds the real fleet 
plus a few sample bookings so the screens are populated. To wipe and reseed at any time:

```bash
npm run db:reset
```

Production build (optional):

```bash
npm run build
npm run start
```

## Things to know (and where to change them)

- Rates, names, descriptions, photos and stock are edited in Admin > Assets.
- The double toilet is one bookable unit. The whole trailer goes out together, so it is a single line of
  inventory, not two.
- Billing is per day from delivery to collection (20 Nov to 23 Nov is 3 days), matching the approved design.
  The unit is treated as physically committed on every day in that window, so it cannot be double booked.
  This rule lives in `src/lib/dates.ts` (`billedDays` and `occupiedDays`).
- Delivery fees and the damage waiver amount are edited in Admin > Settings.
- Every admin server action must call `requireAdmin()`; the middleware alone does not protect them.
- `/admin` is behind a password login (`/admin/login`). Set `ADMIN_PASSWORD` and `SESSION_SECRET`
  in `.env` (see `.env.example`), without both, `/admin` refuses to serve anything. The session
  is a signed, expiring cookie (`src/lib/auth.ts`, enforced in `src/middleware.ts`); there's no
  per-user accounts yet, just one shared password gate.

## Hosting later (Supabase or any Postgres)

The schema is standard Postgres written with Drizzle (`src/db/schema.ts`), so moving off the local engine is
a driver change, not a rewrite:

1. Create a Postgres database (for example a Supabase project) and set `DATABASE_URL`.
2. In `src/db/client.ts`, swap the PGlite client for a Postgres client (for example `postgres` + 
   `drizzle-orm/postgres-js`). The schema, queries, and the rest of the app stay the same.
3. Add authentication (Supabase Auth) and gate `/admin` and the write actions.

See `.env.example` for the variables to fill in.

## Project layout

```
src/
  app/
    page.tsx                 home page
    book/page.tsx            booking (server) -> BookingClient
    legal/                   policy index and pages
    uploads/[name]/route.ts  serves photos uploaded while the app is running
    admin/page.tsx           admin dashboard (server) -> AdminTabs
    quote/[code]/page.tsx    quote reopen (server) -> QuoteView
    api/availability/route.ts  live availability check (GET)
    actions.ts               server actions: create booking, save quote, convert, admin edits
    layout.tsx, globals.css  shell, fonts, brand styles
  components/
    booking/                 BookingClient, ReviewDialog, QuoteView
    admin/                   AdminTabs (overview, bookings, assets)
    ui/                      TopNav, Footer, StatusPill, Icon, ProductImage, PolicyBody
  lib/
    availability.ts          availability engine (authoritative)
    pricing.ts               zones, waiver, price calc
    dates.ts                 billed days and occupancy
    quote.ts, format.ts, types.ts
  db/
    schema.ts                Drizzle Postgres schema
    client.ts                embedded Postgres (PGlite) connection + init
    repo.ts                  typed data access
    seed-data.ts, seed.ts    seed + reset
  middleware.ts              gates /admin/* behind the session cookie
  lib/auth.ts                signed session token create/verify (admin login)
data/                        local database files (gitignored, created on first run)
```

Design tokens are in `tailwind.config.ts` and `src/app/globals.css`. UI: Radix primitives, lucide icons,
Motion, and self-hosted Geist and Inter fonts (no requests to Google).
