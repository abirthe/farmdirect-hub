# Payment and licence system

One system sells all four products: **Cadencr** (news-auto), **Inventory Sync Engine**, **FarmDirect Hub** and **RetroHub**.
It was first built for Cadencr (`SELLING.md`, `lib/licence.mjs`, `sales/api/`) and adapted from ReelFactory's.
This document is the written spec for it. The seat server in `news-auto/sales/api/_seat.js` now serves every product.

## 1. How a sale works

```text
Abroad:      Buyer ── card ──> Gumroad ── email: download + licence key ──> Buyer
Bangladesh:  Buyer ── bKash/Nagad ──> You ── one-use 100%-off Gumroad code ──> Gumroad ── email: download + key ──> Buyer
Managed:     Gumroad membership (monthly) or bKash each month. You run the copy. No key.

Buyer's copy ── POST /api/seat {product, action, key, machine, token} ──> seat server (Vercel)
                                                                       ├── asks Gumroad: is this key real and paid?
                                                                       └── one record per key: which install holds it
```

Gumroad takes the money and issues the key. It cannot limit a key to one install, so the **seat server** does that.
Every product uses the same server and the same rules. Only the meaning of "one install" differs.

## 2. Products and what one key covers

| Product (slug) | Delivery models | One key = one… | Seat code (`machine`) is made from | Enforced where |
| --- | --- | --- | --- | --- |
| Cadencr (`cadencr`) | Managed, licence, setup | news Page | `sha256("cadencr:" + PageID)` | At posting time, every 3 days (`lib/licence.mjs`) |
| Inventory Sync Engine (`inventory-sync`) | Managed, licence, setup | deployment (one Supabase project) | `sha256("inventory-sync:" + SUPABASE_URL)` | On write requests, at most every 3 days; writes stop when unlicensed (`backend/app/licence.py`) |
| FarmDirect Hub (`farmdirect`) | Licence (white-label), setup, managed | deployment (one Supabase project) | `sha256("farmdirect:" + VITE_SUPABASE_URL)` | At build time of the buyer's copy (`scripts/licence-check.mjs`) |
| RetroHub (`retrohub`) | Licence (white-label), setup, managed | store (one Supabase project) | `sha256("retrohub:" + VITE_SUPABASE_URL)` | At build time of the buyer's copy (`scripts/licence-check.mjs`) |

The seat code is formatted as `XXXX-XXXX-XXXX-XXXX` (first 16 hex digits of the hash, upper case). It is a one-way hash, so the seat server never learns the Supabase URL or Page ID.

## 3. Delivery models and prices

Prices are starting points. Raise them as results come in. Prices in Bangladesh are for bKash/Nagad.

| Model | What the buyer gets | Cadencr | Inventory Sync | FarmDirect | RetroHub |
| --- | --- | --- | --- | --- | --- |
| **Managed** (you host and run it) | Their instance on your accounts; you fix it | $49 / ৳4,500 per month (founding $29) | $29 / ৳2,500 per month per merchant (founding $19) | $99 / ৳9,000 per month per marketplace | $39 / ৳3,500 per month per store |
| **Self-hosted licence** (they run it) | Download, one key, setup guide, 12 months of updates | $99 / ৳7,900 | $129 / ৳10,500 | $399 / ৳33,000 | $149 / ৳12,000 |
| **Done-for-you setup** | You install it on their accounts, then keep it running | from $400 + $49/month | from $300 + $29/month | from $900 + $99/month | from $500 + $39/month |

### Why these prices (market check, 2026-12-23)

Public prices found by web search. Treat them as a guide and confirm on each vendor's own page before quoting them to a buyer.

| Product | What buyers compare it with | What those cost | Reading |
| --- | --- | --- | --- |
| Cadencr | Social schedulers: Buffer about $6 per channel per month, Publer $4 to $10 per month, Hootsuite about $99 per user per month | $6 to $99 per month | Schedulers only post. Cadencr also finds, checks and designs the stories. $49 managed sits between a cheap scheduler and Hootsuite; the $29 founding price is closer to the cheap end, to win the first Pages. $99 once pays back in about two months against Hootsuite. |
| Inventory Sync | WhatsApp commerce tools: WATI $59 to $279 per month, Zoko from $49.99 per month | $50 to $280 per month | Those are mostly for Shopify sellers and do not sync stock from chat orders. $29 managed undercuts them for small merchants; a $129 licence is under three months of WATI. |
| FarmDirect | No published product found. A custom agri marketplace is quoted at $13K to $25K by agencies; a generic marketplace builder (Sharetribe) is about $99 per month | $99 per month to $25K once | A $399 licence is far below a custom build, which leaves room to raise it after the first sales. Managed at $99 matches the generic builder while adding the agri and escrow parts. Local cooperatives can rarely pay in USD, so the taka prices matter more than the dollar ones. |
| RetroHub | Game top-up and digital store scripts on CodeCanyon and Gumroad | $39 to $250 once | $149 sits in the middle of that range, with managed hosting, a Telegram bot and server-side pricing as the difference. Do not go above $250 without proof of sales. |

Review prices after the first 10 sales. If more than about 4 in 10 visitors who reach checkout buy, raise the price; if almost none do, check the page before cutting the price.

Rules for all four:
- Start with 5 to 10 founding customers on Managed: 14-day free trial, then a founding price for as long as they stay, in exchange for feedback.
- Do not promise results, revenue, reach or savings you cannot show. No invented testimonials.
- Licence sales are final, with a 7-day replacement if the download or key does not work. Setup: full refund if you cannot get it working. Memberships: cancel any time.

## 4. The seat server

**Where:** `news-auto/sales/` is a separate Vercel project (Root Directory = `sales`). Endpoint: `POST /api/seat`.
**Storage:** a private Vercel Blob store, one small JSON file per key, named by a hash of the key. The key itself is never stored.

### Request

```json
{ "product": "retrohub", "action": "activate", "key": "85DB562A-C11D4B06-A2335A6B-8C079166",
  "machine": "AAAA-BBBB-CCCC-DDDD", "token": "" }
```

- `product`: slug from the table above. Omitted means `cadencr`, so old Cadencr installs keep working.
- `action`: `activate` (take the seat), `validate` (check and rotate the token), `deactivate` (give the seat back).
- `key`: Gumroad licence key, `XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX`.
- `machine`: the seat code from section 2.
- `token`: the secret the install received at activation. Empty on the first activate.

### Answers

Every answer carries `"seat": 1`, so an install can tell this server from any other page.

| Code | Meaning |
| --- | --- |
| 200 | Granted. `activate` and `validate` may return a new `token` to save at once. |
| 400 | Unknown action, unknown product, or malformed seat code |
| 403 | Key revoked (refund, chargeback, disabled), seat taken by another install, or moved too often |
| 404 | Key not found, or this install does not hold the seat |
| 5xx / 429 / 408 | Server busy. The install treats this as "no answer" and keeps going within its grace period |

### Rules the server enforces

1. **One key, one seat.** A second install is refused (403).
2. **Rotating token.** Each successful check returns a new token. A copied install falls behind and is refused, and a leaked key without the token cannot check, free or take the seat.
3. **Moving.** The holder calls `deactivate`; another install can then `activate`. At most 3 moves in 30 days.
4. **Lost reply.** The same install may claim its seat again for 10 minutes after an activation whose answer got lost.
5. **Strangers never reach Gumroad.** `validate` from an install that does not hold the seat is answered 404 without a Gumroad call.
6. **Fail closed.** If a product's Gumroad ID is not configured, the server answers "busy" rather than approving anything.
7. **Refunds.** Gumroad's `verify` reports refunded, charged-back, disabled or lost-dispute sales as ended. The seat answers revoked at the next check.

### Configuration (Vercel project environment)

| Variable | Value |
| --- | --- |
| `GUMROAD_PRODUCT_ID` | Cadencr's Gumroad product ID |
| `GUMROAD_PRODUCT_IDS` | JSON map for the others, for example `{"inventory-sync":"abc","farmdirect":"def","retrohub":"ghi"}` |
| `BLOB_READ_WRITE_TOKEN` | Added by connecting a private Blob store in the Storage tab |

## 5. The client in each product

Every client follows the same contract:

- **Off in the seller's own installs.** `LICENCE_ENFORCE` is unset or false. Only the packaging script turns it on in the zip buyers download.
- **Key** comes from `<PRODUCT>_LICENCE_KEY` (the Gumroad receipt).
- **Check** at most every 3 days (`LICENCE_CHECK_EVERY_DAYS`). If the server cannot be reached, a previously good check stays valid for 14 days (`LICENCE_OFFLINE_GRACE_DAYS`).
- **Without a valid key**, read-only and demo functions still work, so buyers can try the product. Only the money-making action is blocked: posting for Cadencr, writing stock and orders for Inventory Sync, building a deployable bundle for FarmDirect and RetroHub.
- **Never blocks safety actions.** Corrections, removals, exports and logins always work.
- **Never logs the key.**

| Product | Client | State saved in | Release command |
| --- | --- | --- | --- |
| Cadencr | `lib/licence.mjs` | Supabase control store | `npm run licence -- --release` |
| Inventory Sync | `backend/app/licence.py` | `licence_state` table (needs `SUPABASE_SERVICE_ROLE_KEY`), else a temp file | `python -m app.licence --release` |
| FarmDirect | `scripts/licence-check.mjs` (runs as `prebuild`) | the token is kept in the host's build environment (`FARMDIRECT_LICENCE_TOKEN`) | `npm run licence -- --release` |
| RetroHub | `scripts/licence-check.mjs` (runs as `prebuild`) | the token is kept in the host's build environment (`RETROHUB_LICENCE_TOKEN`) | `npm run licence -- --release` |

**Build-time products (FarmDirect, RetroHub).** Hosted builds start with an empty disk, so the secret token cannot be saved between builds. The first build activates the seat and prints the token once; the buyer adds it to the host's build environment (`<PRODUCT>_LICENCE_TOKEN`). Later builds validate with that token. A static token keeps working because the server accepts the previous token without rotating it. If the key is already in use and no token is set, the build stops and says so.

**Honest limit:** the check runs in the buyer's copy. Someone who edits the code can remove it. It stops casual sharing, not a determined cracker. Each product's `LICENCE.txt` forbids removal, and the managed model (where you hold the code) has no such weakness. For the two web storefront products the check also runs when the buyer builds, so a copied repository cannot produce a new deployment bundle without a key.

## 6. Packaging a product for sale

Each product has `npm run package -- --seat-url https://YOUR-SALES-SITE/api/seat` (Cadencr, FarmDirect, RetroHub) or `python scripts/package.py --seat-url ...` (Inventory Sync). The script:

1. takes only git-tracked files and leaves out your data, reports, plans and sales site;
2. resets brand names, reviewers and URLs to placeholders;
3. turns licence enforcement on and writes the seat URL;
4. copies `LICENCE.txt` and `START-HERE.md` into the root;
5. **stops** if any value from your `.env` (12+ characters) appears in a packaged file, printing only the setting's name;
6. writes the zip to `dist/`.

Upload the zip to the Gumroad product's Content tab, next to its **License key** block. Build a new zip for each release.

## 7. Selling in Bangladesh

1. The buyer pays by bKash or Nagad with the product name as the reference.
2. You send a one-use Gumroad offer code at 100% off. The buyer gets the download and key by email like everyone else.
3. For Managed, note the month paid. When a client stops paying, pause their instance.
4. Disable a key in Gumroad to end it after a refund or dispute.
5. Keep a sheet: date, buyer, product, amount, reference, code sent. Check how your income must be declared.

## 8. Set-up checklist (once)

1. **Gumroad products** (one per product and model): licence products with a License key block (copy each product ID); membership products for Managed; setup products without a key.
2. **Seat server:** deploy `news-auto/sales` to Vercel, connect a **private** Blob store, set `GUMROAD_PRODUCT_ID` and `GUMROAD_PRODUCT_IDS`, redeploy.
3. **Terms:** have `LICENCE.txt`, the terms page and the refund policy checked by someone who knows contract law.
4. **Package** each product with its seat URL and upload the zip.
5. **Test purchase for each product** (see section 9).
6. Check Meta's current rules before posting for other people's Pages (Cadencr), and your payment provider's rules before taking customer payments (FarmDirect, RetroHub).

## 9. Test before the first sale (per product)

- [ ] Buy one key yourself with a 100% code.
- [ ] Install the packaged zip for a test deployment; the licence status shows **licensed**.
- [ ] The same key on a second install is refused.
- [ ] `--release` on the first install, then the second install works.
- [ ] Refund the test sale; the first install stops its money action within 3 days and keeps read-only functions.
- [ ] Stop the seat server (or block it); the install keeps working for 14 days, then stops.

## 10. What the code covers and what stays yours

| In the repository, tested | Yours to do |
| --- | --- |
| Seat rules for all four products (`news-auto/tests/sales-seat.test.mjs`) | Create the Gumroad products and the Blob store |
| A licence client in each product, with tests against a fake seat server (the seat rules themselves are tested in news-auto) | Deploy the seat server and set its variables |
| Packaging scripts that refuse to ship secrets | Upload the zips, run the test purchases |
| Draft `LICENCE.txt` and `START-HERE.md` for each product | Legal review, tax declaration, payout setup |
