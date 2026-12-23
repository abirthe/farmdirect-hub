# Start here

FarmDirect Hub is a marketplace where farmers list produce and buyers order it with escrow,
delivery confirmation and disputes. It runs on your own Supabase project and any static host (Vercel).

## Steps
1. Create a Supabase project. Run every file in `supabase/migrations/` in order (SQL editor).
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Set your licence key from the Gumroad receipt: `FARMDIRECT_LICENCE_KEY=...`. One key = one Supabase project.
4. Run `npm ci`, then `npm run build`. The first build prints a `FARMDIRECT_LICENCE_TOKEN`. Add it to your
   host's build environment (hosted builds start empty each time), together with the key and the two VITE variables.
5. Deploy the `dist/` folder, or connect the repository to Vercel.
6. Create the first admin account in Supabase and mark it admin (see `README.md`).
7. Optional modules (RFQ, forward contracts, financing, forecasts, reports) are off. Turn on what you
   need with `VITE_FEATURES=rfq,forward` (or `all`).

## Payments
Orders move to escrow when an admin verifies the buyer's bKash transaction ID. Connecting a payment
gateway is your own agreement with your provider; keep the demo payment button off (`VITE_ENABLE_PAYMENT_SIM` unset).

## Your licence
- `npm run licence` shows the state. Moving to another project: `npm run licence -- --release` first.
- The check runs when you build. Without a valid key you can still develop, test and run the app; you cannot build a new release.
- If the licence server can't be reached, builds go on for 14 days after the last good check.

## Support
- Your tier (Standard or Professional) is shown on your purchase receipt.
- For help, or to book the Professional setup call, reply to your purchase receipt email.
- Standard: email support and 12 months of updates. Professional: priority support (reply within
  1 business day), the setup call and 24 months of updates. New versions arrive in your Gumroad library.

Read `LICENCE.txt` before using it for clients.
