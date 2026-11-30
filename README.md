# 405 Storefront

405 is a clothing storefront with a guest checkout and a private dashboard for running the shop. It uses Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, and Prisma 7 with PostgreSQL through the Neon adapter.

## Features

- **Storefront.** Browse collections and products, select size and color variants, and manage a shopping cart.
- **Guest checkout.** Enter a delivery address, apply discount codes, and pay with Paystack. The receipt includes a private order-tracking link.
- **Store administration.** Sign in at `/authorized/login` to manage products, variant inventory, orders, discounts, and drop announcements. Product images are uploaded via UploadThing.
- **Email.** Resend delivers receipts, store-owner order notifications, newsletter and drop emails, and verification codes for admin account changes.

## Local setup

Use Node.js 22.12 or later in the Node 22 release line, npm, and a dedicated Neon PostgreSQL database for development. The runtime uses the Neon adapter in [db/db.ts](db/db.ts).

```bash
git clone https://github.com/NAMZ-ctrl/finallu405.git
cd finallu405
```

Create a root `.env` and fill in the values from the table below. Set `DATABASE_URL` **before installing dependencies** because `npm ci` runs Prisma generation in its postinstall script, and [prisma.config.ts](prisma.config.ts) requires the variable.

```bash
npm ci
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To test the catalog with real products or access the dashboard, use a development database with product data and a user whose role is exactly `admin` and whose password is bcrypt-hashed. The repo has no admin bootstrap or product seed.

## Environment variables

Keep `.env` local. The two variables with the `NEXT_PUBLIC_` prefix are intended for public use.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string for the app and Prisma CLI. |
| `AUTH_SECRET` | Random signing secret for Auth.js admin sessions. Generate one with `openssl rand -base64 32`. |
| `UPLOADTHING_TOKEN` | UploadThing app token for the admin product image uploader. |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack public key used by the browser at checkout. |
| `PAYSTACK_SECRET_KEY` | Server-side Paystack key for payment verification and webhook signature validation. Use keys from the same Paystack mode, and test locally with test keys. |
| `RESEND_API_KEY` | Resend API key. The email modules initialize the client on import, so supply a key for builds as well as runtime. |
| `SENDER_EMAIL` | Resend sender address. Defaults to `onboarding@resend.dev`. Set a sender on your verified domain for customer email. |
| `STORE_OWNER_EMAIL` | Recipient for new-order notifications and contact address shown in receipts. |
| `NEXT_PUBLIC_APP_URL` | Base URL used in emails, including order-tracking links and images. Use `http://localhost:3000` locally and the public HTTPS origin in production, without a trailing slash. |
| `CRON_SECRET` | Bearer token read by the expired-order cleanup handler. See the deployment caveat below. |

## Database and Prisma

- The [schema](prisma/schema.prisma) defines products and their variants, carts, orders, discount codes, shipping rates, subscribers, and admin account data. Committed SQL migrations are in [prisma/migrations](prisma/migrations).
- Use `npx prisma migrate deploy` to apply committed migrations to a fresh database or an environment that already uses this migration history. When changing the schema, use `npx prisma migrate dev --name <change>` on a development database, then run `npx prisma generate` and review the new migration.
- Both `npm ci` and `npm run build` generate the Prisma client at `prisma/app/generated/prisma`. [db/db.ts](db/db.ts) imports it from that location.
- Optionally run `npx tsx db/seed.ts` on a development database to set the Ibadan shipping rate to ₦5,000. This is the only seed operation. Configure Lagos and interstate rates separately if needed. Checkout falls back to ₦10,000 when the applicable zone has no rate.

## Project layout

| Path | Contents |
| --- | --- |
| `app/(landing)/`, `app/(shop)/` | Landing page, collections, product details, cart, and checkout. |
| `app/order/`, `app/admin/` | Customer order pages and admin dashboard. |
| `app/api/` | Auth.js, Paystack, and UploadThing handlers, plus the stock-release handler source. |
| `actions/`, `libs/` | Server actions and shared pricing, shipping, and checkout logic. |
| `emails/` | React Email templates and Resend delivery code. |

## Deployment

1. Use a Node.js deployment that supports Next.js server routes and server actions. Set the environment variables in the hosting platform before the install and build steps, including the public app URL and Paystack public key.
2. Apply pending migrations with `npx prisma migrate deploy` as a release step against the target database. Run `npm run build`. For a self-hosted Node deployment, serve the build with `npm start`.
3. Configure Paystack to send webhooks to `https://<your-domain>/api/paystack/webhook`. Set up the UploadThing token and Resend sender, then verify admin login, product uploads, and a test checkout through receipt delivery and order tracking.
4. Before relying on automatic inventory recovery, wire up and schedule the [expired-order handler](app/api/cron/release-expired-orders.ts). Checkout creates a 20-minute stock reservation. The handler exists as a standalone source file, with no App Router `route.ts` for it and no scheduler configuration checked in.

The repository does not specify a production host, deployment URL, or CI/CD pipeline.
