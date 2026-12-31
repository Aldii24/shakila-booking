# Shakila Group Booking Demo

Functional multi-business booking demo built with Next.js, PostgreSQL, Drizzle,
npm Workspaces, and Turborepo.

## Applications

- Shakila Glamping: http://localhost:3000
- Shakila Jeep Tour: http://localhost:3001
- Shakila Group Admin: http://localhost:3002
- Central API: http://localhost:3003

## Local setup

Copy `.env.example` to `.env.local`. Set `DATABASE_URL` to a dedicated
development PostgreSQL database, `TEST_DATABASE_URL` to a separate migrated and
seeded integration-test database, and set `BOOKING_ACCESS_TOKEN_SECRET`.
Use the local development database for the commands below.

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

With `APP_MODE=demo`, customers follow the manual bank transfer workflow. Use a
sample JPG or PNG to demonstrate uploading proof and reviewing it in Admin.
The demo stores the proof in PostgreSQL, generates a real downloadable PDF,
renders an email preview, runs post-payment work inline, and disables Turnstile.

## Presentation checklist

1. Start `npm run dev` from the repository root. Once all four apps are ready,
   run `npm run dev:check` in a second terminal to verify local pages, seeded
   catalogs, booking requests, Admin login, and report exports. Glamping
   and the API use Webpack in development to avoid route 404s observed on
   Windows with Turbopack.
2. Open Glamping or Jeep availability and choose an available future date. Create
   a booking using a sample customer and upload an image as proof of the DP.
   The accommodation storefront also supports Homestay and accommodation + Jeep bundles.
3. In Admin → Pembayaran, open the proof and approve the verified amount. Show
   the booking status and timeline, download the invoice, and open the email
   preview. Reopen the booking from the storefront using the code and contact.
4. For check-in, open the seeded **Hana Fitri** booking ending in `900014`,
   record the remaining payment, and check in from **13.00 WIB** on its
   reservation date. The seed uses the Jakarta date when it runs. To refresh the
   scenario on another day, run `npm run db:seed` on the development database.
5. Use the Admin sidebar to show the dashboard, calendar, inventory, customers,
   catalog, settings, and reports. Select **Bulan ini** and a business to show
   populated reports and download PDF or XLSX.

## Local Admin Login

Admin URL: http://localhost:3002/login. Configure `DEMO_ADMIN_EMAIL` and
`DEMO_ADMIN_PASSWORD` locally; credentials are intentionally not displayed by
the application or committed to this repository. Production uses the separate
`ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` variables.

## Quality commands

```bash
npm run db:verify
npm run lint
npm run typecheck
npm run test
npm run build
```

Repository requirements and milestone constraints are documented in
`AGENTS.md` and `docs/`.
