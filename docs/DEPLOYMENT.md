# Deployment

## Temporary Vercel deployment

Cutover completed on 7 October 2026. All five production domains use Vercel
with valid HTTPS. Production readiness, Admin login/CORS/secure cookies,
database-backed dashboard/catalog/availability, and an existing private R2
invoice PDF were verified. Cloudflare recorded a successful automatic
maintenance invocation at 10:44:24 UTC (17:44:24 WIB), with one subrequest and
zero errors. Earlier Worker failures were corrected by using `redirect: "manual"`
and rejecting non-2xx responses; credentials are never forwarded to redirects.

Lint, typecheck, test, and the four-app production build passed. Integration
tests used the separate test database. No customer booking/payment was created
as a production test; the authorized maintenance check expired three overdue
holds through the existing domain service. Neon and the private R2 bucket are
the client's existing resources. Email is disabled, and Admin devices need to
activate push notifications again after the new VAPID configuration.

This cutover used the Vercel CLI. Source changes remain local and uncommitted;
Git integration has not been connected. The GitHub `PRODUCTION_HOSTING`
repository variable was not set because `gh` is unavailable on this machine.
The updated workflow skips the VPS deploy unless that variable is `vps`.

The four Next.js applications can run as separate Vercel projects while the
VPS is unavailable. PostgreSQL stays on the existing Neon database; payment
proofs and invoices stay in the existing private R2 bucket. This changes hosting
only, not booking or payment behavior.

| Project | Root Directory | Production domains |
| --- | --- | --- |
| `shakila-api` | `apps/api` | `api.shakilagrup.com` |
| `shakila-admin` | `apps/admin` | `admin.shakilagrup.com` |
| `shakila-glamping` | `apps/glamping` | `shakilagrup.com`, `glamping.shakilagrup.com` |
| `shakila-jeep` | `apps/jeep` | `jeep.shakilagrup.com` |

`shakilagrup.com` is served by `apps/glamping`: its `/` is rewritten to the
Shakila Grup portal (`/group`) and `/company` is the public company profile with
Organization JSON-LD. `robots.txt` and `sitemap.xml` are host-aware, so
`shakilagrup.com` lists the portal pages and `glamping.shakilagrup.com` lists the
storefront pages.

Each app has its own `vercel.json`, installs npm 11.12.1 to satisfy the repository
package-manager requirement, runs `npm ci` from the repository root, and builds
only its workspace through Turbo. Select Node.js 24.x and
include source files outside the Root Directory. Leave Output Directory at the
Next.js default. Fluid Compute is enabled with one Singapore region; API route
functions have a maximum duration of 300 seconds. No paid upgrade is configured
by repository files. Vercel's plan usage limits and commercial-use terms still
apply independently of technical deployment compatibility.

Next.js uses its default output on Vercel and `standalone` on the VPS. Next.js
16.3's Vercel build adapter conflicts with standalone copying (missing
`next-server.js.nft.json`); the hosting flag avoids this without changing Docker
deployment output. See [Next.js issue 96646](https://github.com/vercel/next.js/issues/96646).

### Payment proof upload compatibility

Vercel Functions have a 4.5 MB request/response payload limit. The existing
payment proof transport uses base64 in JSON, so a 5 MB image exceeds that limit.
On Vercel only, the shared upload contract caps images at 3 MiB (4 MiB after
base64 encoding, leaving room for JSON metadata). Both storefronts display and
enforce the same limit, and the API validates it server-side. The default VPS
limit remains 5 MiB. Historical proof records and financial/payment rules are
unchanged. `VERCEL=1` is supplied by the platform; Turbo passes it into builds,
and Next.js exposes only the derived public hosting flag to the storefronts.

### Environment configuration

Restore production values from the VPS's `.env.production` or a secure backup;
do not upload the local demo environment as production. The API needs the
server-side variables in `.env.production.example`, including Neon, booking
access/session secrets, production Admin credentials, Turnstile, private R2,
and the dedicated maintenance `CRON_SECRET`. Keep `APP_MODE=production`,
`EMAIL_PROVIDER=disabled`, `INVOICE_STORAGE=r2`, `BACKGROUND_JOB_MODE=request`,
`TURNSTILE_MODE=cloudflare`, and `ALLOW_DEMO_RESEED=false`.

Resend is unused for this migration: leave its credentials empty. Disabled email
returns a skipped result without delivery or an `EMAIL_SENT` event. Invoices
remain accessible through the booking website. Configure VAPID keys for the
client's Admin browser push notifications and preserve them across deployments.
The Admin must grant browser notification permission and activate each device.
If VAPID keys change, previously subscribed devices must subscribe again.

For Glamping and Jeep, configure the public bank/contact values from
`.env.production.example` plus:

```text
NEXT_PUBLIC_API_URL=https://api.shakilagrup.com/api/v1
NEXT_PUBLIC_GLAMPING_URL=https://glamping.shakilagrup.com
APP_MODE=production
TURNSTILE_MODE=cloudflare
NEXT_PUBLIC_TURNSTILE_SITE_KEY=<existing public site key>
```

Admin needs `NEXT_PUBLIC_API_URL=https://api.shakilagrup.com/api/v1`.
Do not put database credentials or provider secrets in frontend projects.
Public variables are embedded during build, so changing them requires redeploying.
Production environment values must target Production; use a separate database
and credentials for Preview deployments.

### Cutover

1. Import the same repository into the four projects, restoring production
   configuration before deploying. Deploy the API first, then the frontends.
2. Check `/api/v1/health`, production Admin login, and database connectivity.
   The health endpoint checks configuration readiness, not database connectivity.
3. Set the GitHub repository Actions variable `PRODUCTION_HOSTING=vercel`.
   The existing quality gate keeps running. The VPS deployment job now runs
   only when `PRODUCTION_HOSTING=vps`, so an unset variable also skips the
   stopped server during migration.
   Vercel Git integration can deploy the four projects once connected. CLI
   deployment from the repository root is also supported; deploy only source
   that has passed the lint/typecheck/test/build gate.
4. Add all five production domains to their Vercel projects. Replace only their
   Cloudflare Tunnel DNS records with the exact records Vercel supplies. Preserve
   email MX/TXT records, R2 settings, and unrelated DNS. Start with DNS-only
   records and verify domain ownership/TLS in Vercel.
5. Keep API `ALLOWED_ORIGINS` equal to the four production frontend origins
   listed in `.env.production.example`. Keeping the existing custom domains
   preserves the Admin/API same-site cookie relationship and existing Turnstile
   hostname configuration. Separate `*.vercel.app` URLs should not be used as
   the final Admin/API login setup.
6. Deploy `deploy/booking-maintenance/worker.js` as `shakila-booking-maintenance`
   on Cloudflare Workers Free, with the cron `* * * * *`. Set its `API_URL` to
   `https://api.shakilagrup.com` and its encrypted `CRON_SECRET` to the same value
   as the API. The Worker calls the authenticated Central API maintenance route;
   do not substitute a daily Vercel Hobby cron. Confirm scheduled requests and
   invoice generation before accepting real customer bookings. No Inngest keys
   are required for this mode. Cron changes can take up to 15 minutes to propagate.
   Worker invocation logs are enabled; they record only maintenance counts or
   an HTTP status on failure, never the authorization secret or booking details.
7. Verify availability, a controlled booking/proof upload, Admin verification,
   invoice downloads, and any enabled notifications. Do not reseed, reset, or create automatic
   production payments during deployment.

`.vercelignore` excludes local environment files and secrets from CLI uploads.
No database migration is introduced by this hosting change. Apply existing
pending migrations only after verifying the target production database and
its migration history.

To return to the VPS, deploy the desired commit using the existing process,
verify container health, restore only the application DNS records to the
Cloudflare Tunnel, and set `PRODUCTION_HOSTING=vps`. Neon and R2 remain unchanged.

## VPS Deployment

This deployment keeps PostgreSQL on Neon and runs the four Next.js applications
behind an outbound-only Cloudflare Tunnel on one Ubuntu 24.04 VPS.

## Routing

| Hostname | Private service URL |
| --- | --- |
| `shakilagrup.com` | `http://glamping:3000` |
| `glamping.shakilagrup.com` | `http://glamping:3000` |
| `jeep.shakilagrup.com` | `http://jeep:3001` |
| `admin.shakilagrup.com` | `http://admin:3002` |
| `api.shakilagrup.com` | `http://api:3003` |

The production frontend API base URL is
`https://api.shakilagrup.com/api/v1`. No application or proxy port is published
on the host; `cloudflared` reaches each service through the private Compose
network.

## First deployment

1. Run `deploy/bootstrap-ubuntu.sh` once as root. It installs Docker Engine and
   Compose, enables a 2 GB swap file with low swappiness, and keeps only SSH
   allowed by UFW.
2. Copy the repository to `/opt/booking-demo` without local `.env*`, `.git`,
   `node_modules`, `.next`, or build cache directories.
3. Copy `.env.production.example` to `.env.production`, fill secrets on the VPS,
   and restrict it with `chmod 600 .env.production`.
   `APP_MODE=production`, Cloudflare Turnstile, production-only Admin
   credentials, and the private `R2_PAYMENT_PROOFS_BUCKET_NAME` are mandatory.
4. Create a remotely managed Cloudflare Tunnel, configure the five public
   hostnames above, store its token in `secrets/cloudflare_tunnel_token`, and
   restrict that file with `chmod 600`.
5. Run `deploy/deploy.sh <40-character-git-sha>` as root. Migration and
   application images are deliberately built sequentially to avoid concurrent
   compiler memory spikes. The script applies committed Drizzle migrations,
   never seeds or resets production, requires existing containers to be
   healthy before rollout, waits for each replacement container's healthcheck,
   and restores the previously running application images if build, migration,
   rollout, or container health verification fails. It does not call public
   Cloudflare hostnames from the VPS.

## Continuous deployment

`.github/workflows/production.yml` runs the complete lint, typecheck, test, and
build gate for every push to `main`. Deployment starts only after that gate
passes. The workflow synchronizes the tested commit to `/opt/booking-demo`
while preserving `.env.production` and `secrets/`, then invokes the serial,
rollback-aware deployment script.
After the VPS reports successful container health, the GitHub Actions runner
checks all five public hostnames with bounded retries. This keeps public
Cloudflare ingress verification outside the VPS deployment precondition.

Configure these GitHub Actions repository secrets:

- `VPS_HOST`
- `VPS_USER`
- `VPS_SSH_PRIVATE_KEY`
- `VPS_KNOWN_HOSTS`

Production environment values, Cloudflare credentials, database credentials,
and R2 credentials remain only in ignored files on the VPS. They are not copied
from CI or committed to the repository.

### Admin Web Push production setup

Generate a VAPID key pair once and add the following values to the ignored
`/opt/booking-demo/.env.production` file used by the `api` container:

```bash
npx web-push generate-vapid-keys
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@shakilagrup.com
```

`VAPID_PUBLIC_KEY` is returned only to an authenticated Admin browser. Never
commit or expose `VAPID_PRIVATE_KEY`. The deploy migration creates
`admin_push_subscriptions`; after deployment, install the Admin site as a PWA
on each target phone and use **Aktifkan Notifikasi** once per device.

## Operations

Use `docker compose --env-file .env.production ps` for container health and
`docker compose --env-file .env.production logs --tail=200 SERVICE` for logs.
All services use `unless-stopped`, bounded JSON logs, health checks, CPU limits,
and memory limits. The API CORS allowlist is fixed in Compose to the three
production frontend origins. Secrets are stored only in ignored files on the
VPS.

Payment proof objects are written only to the private R2 bucket configured by
`R2_PAYMENT_PROOFS_BUCKET_NAME`. Invoice PDFs use that same verified private
bucket under the `invoices/` prefix; `R2_BUCKET_NAME` remains a fallback for
older environments. Do not attach a public/custom domain to the bucket. Admin
previews and downloads are streamed through authenticated API endpoints;
legacy proof blobs already stored in PostgreSQL remain readable and are not
deleted or migrated automatically.
