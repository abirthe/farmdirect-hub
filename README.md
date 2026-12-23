# FarmDirect Hub

A produce marketplace where farmers sell straight to buyers. Farmers map their fields and list harvests,
buyers order and pay, the payment is held in escrow until the buyer confirms delivery, and an admin settles
disputes. Built with React, TypeScript and Supabase. The public name in the app is "AgroDirect"; change it to yours.

New here? Follow `START-HERE.md`: it takes about an hour.

## What it does

### The core trade (always on)
- **Listings.** Farmers list a harvest with crop, grade, quantity and price. Buyers browse the marketplace, search, filter by crop and sort by price or newest.
- **Orders and escrow.** An order moves through `INITIATED → ESCROW_LOCKED → IN_TRANSIT → DELIVERED → RELEASED`. Prices, quantities and fees are worked out in the database (`place_order`, `transition_order`), never in the browser.
- **bKash payment check.** The buyer pays your bKash number and enters the transaction ID. An admin matches it against the bKash statement before escrow locks. There is no automatic payment gateway; connecting one is your own agreement with a provider.
- **Disputes.** A buyer can report a weight problem, a quality problem or non-delivery, and add evidence. An admin resolves it with a full refund or a full release.
- **Roles.** Farmer, buyer and admin. Roles come from the database only: nobody can sign up as an admin (see *First administrator* below).
- **Audit log.** Admin actions are written to an append-only `audit_log`. Each row carries a SHA-256 hash of the row before it, and updates and deletes are blocked, so tampering shows.

### Farmer tools
- **Field mapping.** Draw field boundaries on a satellite basemap (Leaflet and Leaflet-Geoman). The area is measured in hectares, acres, square metres and bigha.
- **Yield estimate.** A rule-based formula in `src/lib/ml-service.ts` estimates harvest size and date from field size, crop, planting date and weather. It is an estimate for planning, not a trained machine-learning model.
- **Crop-health estimate.** `src/services/satelliteNdviService.ts` derives an NDVI-style score from Open-Meteo weather and soil data. It does not read satellite images.
- **Sensor readings.** A sensor registry and a `ingest_sensor_telemetry` database function store soil and weather readings. No device firmware or hardware integration is included: your devices or a gateway call that function. Readings feed simple irrigation, fertiliser and fungal-risk suggestions (`20261009130000_precision_prescriptions.sql`).

### Buyer tools
- Order tracking, spend totals and a supplier list built from the buyer's own orders.
- Delivery tracking with carrier, waypoints and road routes from the public OSRM demo server. Positions are entered through `update_shipment_telemetry`; there is no live GPS integration.
- A public batch trace page (`/trace`) that shows where an order came from.

### Admin tools
- Verify bKash payments, release or refund escrow, resolve disputes, suspend listings.
- Identity checks: format checks for Bangladesh national ID, land-record and trade-licence numbers, plus duplicate detection. The watchlist check only matches built-in test tokens: plug in a real screening service before relying on it.
- Platform fee tiers by order size, in basis points; the fee is fixed on each order when it is placed.

### Optional modules (off by default)
Turn them on with `VITE_FEATURES=rfq,forward,financing,forecasts,reports` (or `all`). They work, but they have not been used with real customers yet:
- **rfq**: buyers post requests for quotes, farmers bid, the buyer awards one.
- **forward**: forward contracts for a future harvest.
- **financing**: a credit-style score (300–850) from a fixed formula over crop-health and weather data. It is illustrative and is not a lending decision.
- **forecasts** and **reports**: regional supply and price outlooks computed from the data in your database.

## Stack
| Layer | Technology |
| :--- | :--- |
| App | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Data | TanStack Query, Zod |
| Maps | Leaflet, Leaflet-Geoman; Esri and OpenStreetMap tiles |
| Charts | Recharts |
| Backend | Supabase: Postgres with row level security, Auth, `SECURITY DEFINER` functions |
| Public APIs | Open-Meteo (weather and soil), OSRM (routes) |
| Tests | Vitest and Testing Library: 122 tests, plus 9 licence-check tests |

## Run it locally
Needs Node 20 or later and a Supabase project.

1. Install:
   ```bash
   npm ci
   ```
2. Copy `.env.example` to `.env` and fill it:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_BKASH_NUMBER=01XXXXXXXXX
   ```
   The app stops with a clear message if either Supabase value is missing.
3. Run every file in `supabase/migrations/` in order, in the Supabase SQL editor.
4. Start it:
   ```bash
   npm run dev
   ```
   Open http://localhost:8080.

### Settings
| Variable | What it does |
| :--- | :--- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Your Supabase project |
| `VITE_BKASH_NUMBER` | The number buyers pay into, shown at checkout |
| `VITE_FEATURES` | Optional modules, comma separated, or `all` |
| `VITE_ENABLE_PAYMENT_SIM` | Local demos only: a button that fakes a bKash payment |
| `VITE_ENABLE_DEMO_TOOLS` | Local demos only: buttons that write made-up sensor and GPS readings |

Never set the last two on a live site. Server secrets (the service-role key, payment webhook secrets) belong in Supabase secrets, never in `VITE_*` variables.

### First administrator
There is no built-in admin. Sign up in the app, then run this once in the Supabase SQL editor:
```sql
UPDATE public.users SET role = 'ADMIN', status = 'VERIFIED'
WHERE id = (SELECT id FROM auth.users WHERE lower(email) = lower('you@your-company.example'));
ALTER DATABASE postgres SET app.bkash_escrow_number = '01XXXXXXXXX';
```

## Check it
```bash
npm test            # 122 tests
npm run lint
npm run typecheck
npm run build
```
CI runs lint, type checks, tests and a build on every push (`.github/workflows/ci.yml`).

## Deploy
It builds to static files in `dist/`. On Vercel, connect the repository and set `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`, `VITE_BKASH_NUMBER`, `VITE_FEATURES` if you use modules, and your licence values
(see `START-HERE.md`). `vercel.json` serves the app and sets security headers. Any other static host works the same way.

## Layout
```
src/
  features/     one folder per area: marketplace, payments, disputes, farmer, buyers, logistics,
                iot, prescriptions, kyc, audit, fees, traceability, rfq, forward, financing, forecasts, reports
  pages/        routes
  components/   layout, maps, auth and shared UI
  lib/          area maths, yield estimate, currency, feature flags
  services/     Open-Meteo and OSRM clients
supabase/migrations/   database schema, policies and functions, applied in order
docs/ARCHITECTURE.md   how the pieces fit
```

## Licence
Sold copies are covered by the commercial licence in `LICENCE.txt`, which comes with your download. It is not open source: do not resell or redistribute the code.
