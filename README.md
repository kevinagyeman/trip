# Trip

A booking and quotation platform for transport companies (airport transfers and private trips).

Each transport company gets its own booking page. Customers request a trip, the company sends a quote, the customer accepts it, and the company confirms the pickup and assigns a driver. One installation serves many companies; each company only ever sees its own customers and requests.

## How it works

**Roles**

| Role | What they do |
|---|---|
| Customer (`USER`) | Registers through a company's booking link, requests trips, accepts quotes, adds flight details, messages the company |
| Company admin (`ADMIN`) | Quotes and confirms requests, assigns drivers and pickup times, manages company settings |
| Super admin (`SUPER_ADMIN`) | Manages all companies and can view every request |

**Trip request lifecycle**

```
PENDING → QUOTED → ACCEPTED → CONFIRMED → COMPLETED
                 ↘ REJECTED            ↘ CANCELLED
```

A request is an ordered list of routes (`airport_in`, `airport_out`, `standard`). The customer fills in departure details; the company adds pickup and driver details after confirmation.

**Main pages**

| Path | Who | Purpose |
|---|---|---|
| `/register-company` | New company | Sign up a company and its first admin (activated after email verification) |
| `/book/[slug]` | Customer | A company's public booking page and the only way customers register |
| `/request/[token]` | Customer | View and act on one trip request (link sent by email) |
| `/admin` | Company admin | Requests, stats, data and settings |
| `/super-admin` | Super admin | Companies and all requests |

Emails (quotes, confirmations, admin alerts) are sent through Resend in the recipient's language. Admins also get in-app notifications and can switch individual emails off in settings.

## Tech stack

Next.js 15 (App Router) · tRPC · Prisma on MySQL · NextAuth v5 (JWT) · next-intl (English, Italian) · Tailwind CSS 4 + shadcn/ui · React Email + Resend · Biome

## Getting started

**Requirements:** Node.js 20+, a MySQL database, a [Resend](https://resend.com) API key.

```bash
npm install            # also generates the Prisma client
cp .env.example .env   # then fill in the values below
npm run db:push        # create the tables in your database
npm run dev            # http://localhost:3000
```

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | MySQL connection string |
| `RESEND_API_KEY` | Yes | Sending email |
| `AUTH_SECRET` | In production | Signs session tokens (`npx auth secret` generates one) |
| `RESEND_FROM_EMAIL` | Recommended | Sender address; defaults to `onboarding@resend.dev` |
| `APP_URL` | Recommended | Public URL used in email links |
| `ADMIN_EMAIL` | Optional | Fallback recipient when a company has no admin users |

Variables are validated at startup in `src/env.js`; set `SKIP_ENV_VALIDATION=1` to skip this (e.g. in Docker builds).

### First super admin

There is no sign-up for super admins. Register a user normally, then set its `role` to `SUPER_ADMIN` in the `User` table, for example with `npm run db:studio`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run lint` / `npm run check:fix` | Biome lint / lint and format |
| `npm run db:push` | Apply `prisma/schema.prisma` to the database |
| `npm run db:studio` | Browse the database |
| `npm run email:preview` | Preview email templates at http://localhost:3001 |

There are no automated tests.

## Changing the database schema

The project has no migration files: edit `prisma/schema.prisma` and run `npm run db:push`.

When a change adds or renames a column on an existing model, **push it to the production database before deploying the code**. Prisma reads every column by default, so code that expects a column the database doesn't have breaks every query on that model, not just the new feature.

## Project structure

```
prisma/schema.prisma        Database schema
messages/en.json, it.json   Translations (every key must exist in both)
src/app/[locale]/           Pages
src/app/_components/        Feature components (admin/, trip-requests/, ui/)
src/components/ui/          shadcn/ui primitives (generated, don't edit by hand)
src/server/api/routers/     tRPC routers
src/server/auth/            NextAuth configuration
src/server/emails/          Email sending for trip events
src/emails/                 React Email templates
src/env.js                  Environment variable validation
```

For architecture details and coding conventions, see [CLAUDE.md](./CLAUDE.md).
