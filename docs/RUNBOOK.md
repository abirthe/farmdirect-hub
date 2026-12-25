# Runbook: FarmDirect Hub

What to do when deploying, rolling back, restoring, rotating a key, or when a provider is down.
Keep it short and true: update it in the same pull request as the change it describes.

| | |
|---|---|
| Runs on | Vercel |
| Data | Supabase (FarmDirect project) |
| Public URL | https://farmdirect.retrohub.tech (sales page); app per buyer |
| Healthy means | sign-in works and the marketplace list loads |
| Providers | Supabase, bKash, SMS provider |

## Deploy

1. Open a pull request. CI (`ci`, `security`) must be green: branch protection on `main` enforces it.
2. Merge. Pushing to `main` deploys through the Vercel git integration once it is connected; until then `npx vercel deploy --prod` from a clean checkout of a green commit.
3. Check: sign-in works and the marketplace list loads. Watch error tracking for 15 minutes.

Local equivalent of CI: `npm ci && npm run lint && npm run typecheck && npm test && npm run build`

## Roll back

- **Vercel:** Deployments → the last good deployment → *Promote to Production* (instant, no rebuild). Then revert the bad commit with a pull request so `main` matches production.
- **Database migration went wrong:** stop, do not hand-edit production. Write a forward migration that undoes it; restore from backup only if data was lost.

## Restore a backup

Backups: the `backup` workflow, nightly, encrypted, 30 days (Actions → backup → a run → Artifacts).

1. Download the artifact and check it: `sha256sum -c db-*.sha256`.
2. Decrypt: `gpg --decrypt db-<stamp>.dump.gpg > db.dump` (passphrase: `BACKUP_PASSPHRASE` in the password manager).
3. Restore into a **scratch** database first, never straight over production:
   `pg_restore --no-owner --no-privileges -d "$SCRATCH_DB_URL" db.dump`
4. Compare row counts of the main tables with production, then decide whether to swap.

### Drill log

| Date | Backup used | Restored to | Row counts match | Time taken | By |
|---|---|---|---|---|---|
| _not yet run_ | | | | | |

## Rotate a key

Secrets live only in the platform's secret store (Vercel env vars, GitHub Actions secrets, Supabase function secrets) and in the password manager. Never in the repo: the `security` workflow's gitleaks scan fails the build if one lands.

Secrets in this product: Supabase service role key, bKash merchant credentials (when live), SMS provider key (when live).

1. Create the new key at the provider; keep the old one working.
2. Update it in every store that holds it, redeploy, and check the product is healthy.
3. Revoke the old key. Note the date in the table below.

| Secret | Last rotated | Next due |
|---|---|---|
| _fill in_ | | |

## A provider is down

1. Confirm on the provider's status page.
2. The product should degrade, not break: say what still works on the status line or banner if there is one.
3. Nothing to fix on our side: wait, and keep watching error tracking. If it lasts over 4 hours, tell affected customers.

## Incident

1. Stop the harm first (roll back, disable the feature, rotate the leaked key).
2. Write down what happened, when, who was affected and what you did, in `docs/incidents/<date>.md`.
3. Fix the cause with a pull request that includes a test.
