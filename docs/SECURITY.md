# Security: FarmDirect Hub

## Reporting a vulnerability

Email **hello@retrohub.tech** with "Security" in the subject. Please do not open a public issue.
We reply within 3 working days. Contact details are also published at
https://retrohub.tech/.well-known/security.txt.

## OWASP ASVS 5.0 Level 1 checklist

Status as of 2026-12-25. **Pass** means the evidence exists and can be shown; **Partial** means some
of the level-1 requirements in the chapter are met but not all are evidenced; **Open** means not
done. A chapter moves to Pass only with a link to the evidence (a test, a config line, a CI run).

| Chapter | How this product meets it | Status |
|---|---|---|
| V1 Encoding and sanitization | React escapes output by default; no raw HTML from users | Partial |
| V2 Validation and business logic | Server-side validation on writes; database constraints | Partial |
| V3 Web frontend security | Header set in vercel.json (CSP without `unsafe-eval`, HSTS, nosniff, frame-ancestors, Referrer-Policy, Permissions-Policy) | Pass |
| V4 API and web service | Auth required on every non-public endpoint; CORS limited to known origins | Partial |
| V5 File handling | Uploads (if any) go to private storage with type and size limits | Open |
| V6 Authentication | Supabase Auth (or the app's own auth); rate limit on sign-in | Partial |
| V7 Session management | Provider-managed sessions; sign-out clears tokens | Partial |
| V8 Authorization | Row level security on every table, tested as anon, another user and the owner (S4 RLS tests) | Open |
| V11 Cryptography | TLS everywhere; secrets encrypted at rest by the provider | Partial |
| V12 Secure communication | HTTPS only, HSTS with includeSubDomains | Pass |
| V13 Configuration | No secrets in git (gitleaks on full history in CI); dependency audit blocks high/critical; Dependabot weekly | Pass |
| V14 Data protection | Personal data limited to what the product needs; backups encrypted (backup workflow) | Partial |
| V15 Secure coding and architecture | Lint and types in CI; decisions in docs/DECISIONS.md | Pass |
| V16 Logging and errors | Errors logged without secrets; error tracking (Sentry) to be connected | Open |

## Automated gates

- `security` workflow: gitleaks on the full git history, and the dependency audit at high severity. Runs on every push, every pull request and weekly.
- Dependabot: grouped weekly updates; security fixes as their own pull requests.
- `ci` workflow: lint, types, tests and build must pass before merge.

## Open items

- Turn every **Open** and **Partial** row above into **Pass**, with evidence.
- Connect error tracking (Sentry) and uptime alerts.
