# Vastra House: clothing catalogue with enquiry workflow

A Next.js 15 (App Router) + TypeScript + Tailwind + PostgreSQL/Prisma site where customers browse clothes and tap **Interested**. The enquiry is saved, the dealer gets an email and an SMS, and the customer is shown the dealer's contact details. There is no cart or checkout.

The store name is a placeholder: set `NEXT_PUBLIC_STORE_NAME` in `.env`.

## What was verified, and what was not

Verified in a sandbox without database or internet access to third parties:

- `tsc`, `next build` (lint + types) pass; 44 unit tests pass (`npm test`).
- Running server: enquiry validation (bad mobile, no consent, honeypot, bad JSON), admin login with a bcrypt hash from `.env`, middleware redirect/401, tampered cookie, cross-origin admin POST blocked (403), disguised non-image upload blocked (415), security headers.

**Not verified here, so test them on your machine (steps below):** real PostgreSQL queries and the migration SQL, live Resend/MSG91/Cloudinary calls, and visual review in a browser. The migration SQL was written by hand to match `schema.prisma` because Prisma's engine download was blocked; run `npx prisma migrate dev` once and Prisma will confirm there is no drift.

The 26 product images in `public/seed/` are **illustrated placeholders** (so nothing is a broken link). Replace them with real photographs through the admin dashboard.

## 1. Run locally

Requirements: Node 20+, PostgreSQL 14+.

```bash
npm install
cp .env.example .env          # then edit .env (see below)
createdb clothing_store       # or use the Docker command below
npm run db:migrate            # creates tables
npm run db:seed               # sample categories + 12 products
npm run dev                   # http://localhost:3000
```

PostgreSQL via Docker, if you prefer:

```bash
docker run -d --name store-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=clothing_store -p 5432:5432 postgres:16
```
`DATABASE_URL` in `.env.example` already matches that command.

### Admin login

```bash
npm run hash-password -- "choose-a-long-password"
```
Paste the printed `ADMIN_PASSWORD_HASH='…'` line into `.env` exactly as printed (the `\$` escapes are required because Next.js expands `$` in env files). Set `ADMIN_EMAIL`, and `AUTH_SECRET` (`openssl rand -base64 32`). Sign in at `/admin/login`.

`AUTH_SECRET` is used here instead of `NEXTAUTH_SECRET` because sessions use a signed JWT cookie (`jose`) rather than NextAuth.

> Safari does not store `Secure` cookies on plain `http://localhost`. In production mode the session cookie is `Secure`, so test the admin area with `npm run dev` (or Chrome/Firefox) locally.

## 2. External services

Every service is optional locally. When one is not configured the enquiry is still saved and that notification is recorded as `SKIPPED`, never as sent.

### Email (Resend)
1. Create an account at resend.com and an API key → `RESEND_API_KEY`.
2. Testing: `EMAIL_FROM=onboarding@resend.dev`. Resend only delivers this sender to **your own account email**, so set `DEALER_EMAIL` to that address while testing.
3. Production: verify your domain in Resend, then `EMAIL_FROM="Vastra House <enquiries@yourdomain.com>"`. Gmail may place first emails in spam until the domain has SPF/DKIM set up.
4. Test: submit an enquiry, then open **Admin → Enquiries**. The Email badge shows `sent` (hover for provider response).

### SMS (MSG91, India)
Indian SMS requires DLT registration. In short:
1. Register your business (entity) and a **sender ID (header)** on a DLT portal (Jio, Airtel, Vodafone-Idea, BSNL, etc.).
2. Register this template as a *service/transactional* template:
   `New Clothing Store Enquiry! Customer: {#var#}, Mobile: {#var#}. Product: {#var#}. Enquiry ID: {#var#}. Please contact the customer.`
3. In MSG91 create a **Flow** using that template with variables named exactly `customer`, `mobile`, `product`, `enquiry_id`, add your DLT entity/template IDs and sender ID, and copy the Flow's template ID → `MSG91_TEMPLATE_ID`. Auth key → `MSG91_AUTH_KEY`.
4. The sender ID is bound to the flow inside MSG91, which is why there is no `SMS_SENDER_ID` variable.

`SENT` means **MSG91 accepted the request**, not that the handset received it. Check MSG91's delivery reports for final handset status. Approval typically takes days, so start early.

### Images (Cloudinary)
Create a Cloudinary account and fill the three `CLOUDINARY_*` variables. Without them, uploads in development are saved to `public/uploads/` (git-ignored); in production uploads are refused with a clear message rather than silently stored on a disk that may vanish.

## 3. How the enquiry flow works

1. **Interested** opens an accessible `<dialog>` for that product (focus trap, Esc to close).
2. Client and server both validate with the same Zod schema; mobile must be a valid Indian number (6-9 start, 10 digits).
3. `POST /api/enquiries` saves the enquiry (ID like `ENQ-20261127-K7M2P`) linked to the product, **then** returns the dealer's contact details. The success screen is only shown after that response.
4. After the response is sent, Email and SMS are sent independently, with up to 3 attempts for temporary failures (network, 429, 5xx) and the outcome stored in `NotificationLog`.
5. If a notification fails, the enquiry is still stored; **Admin → Enquiries** shows the status and a **Retry failed** button. The customer is never told a message was sent; the success text only says the enquiry was submitted and shows the dealer's details.

Spam protection: per-IP rate limit (5 per 10 min), honeypot field, same person + same product within 10 minutes returns the original enquiry (no duplicate record or notification), and a per-mobile cap of 5 per hour enforced in the database. The in-memory IP limiter is per server instance; on serverless hosting rely on the database cap or swap in Redis/Upstash (`src/lib/rate-limit.ts`).

## 4. Project layout

```
prisma/              schema.prisma, migrations/, seed.ts
src/app/(site)/      public pages: home, collections, new-arrivals, products/[id], about, contact
src/app/admin/       login + protected panel (dashboard, products, categories, enquiries)
src/app/api/         route handlers (public + /admin, admin routes guarded twice: middleware + requireAdmin)
src/components/      UI (EnquiryModal, ProductCard, filters, admin forms)
src/lib/             validation (Zod), phone, auth/session, rate-limit, dealer, db
src/server/          products queries, enquiry service, upload, admin queries
src/services/        email (Resend), sms (MSG91), notify (retry + logging)
src/tests/           Vitest suites for validation, enquiry service, notifications, MSG91, upload
```

Public API: `GET /api/products` (`q`, `category`, `sort=newest|price-asc|price-desc`, `featured`, `availableOnly`, `page`, `limit`), `GET /api/products/:id`, `GET /api/categories`, `POST /api/enquiries`. Public responses never include customer data.

## 5. Tests

```bash
npm test          # unit tests (no database needed)
npm run typecheck
```

## 6. Deployment checklist

- Provision PostgreSQL (Neon, Supabase, RDS, …) and set `DATABASE_URL`; run `npm run db:deploy` (applies migrations) and optionally `npm run db:seed`.
- Set every variable from `.env.example` in your host. Set `NEXT_PUBLIC_SITE_URL` to the real URL.
- Build command `npm run build`, start command `npm start` (Node 20+). Always serve over HTTPS (session cookie is `Secure` in production).
- Verify the domain in Resend, finish MSG91 DLT approval, configure Cloudinary.
- Behind a proxy/CDN, make sure `x-forwarded-for` is set so IP rate limiting sees real client IPs.
- Change seeded sample products from the admin before launch.

## 7. Customising

- Categories: **Admin → Categories** (add, rename, delete when empty). Homepage tiles follow them automatically, plus a fixed *New Arrivals* tile.
- Social links: `NEXT_PUBLIC_INSTAGRAM_URL`, `…_FACEBOOK_URL`, `…_YOUTUBE_URL` (only the ones set are shown).
- Colours/fonts: `tailwind.config.ts` and `src/app/layout.tsx` (Instrument Serif + Hanken Grotesk).
- Placeholder images can be regenerated with `node scripts/generate-seed-images.mjs`.
# wearvault
