# Project Structure

This Next.js app is organised into three top-level areas under `src/`:

```
src/
├── frontend/          ← PUBLIC site (no login required)
│   ├── pages/         ← Next.js pages for public visitors
│   │   ├── page.tsx             Home page
│   │   ├── collections/         Browse all products
│   │   ├── products/[id]/       Single product detail
│   │   ├── new-arrivals/        Latest items
│   │   ├── about/               About the store
│   │   └── contact/             Contact page
│   └── components/    ← UI components used only on the public site
│       ├── Header.tsx
│       ├── Footer.tsx
│       ├── ProductCard.tsx
│       ├── ProductImage.tsx
│       ├── ProductGallery.tsx
│       ├── CatalogueFilters.tsx
│       ├── EnquiryModal.tsx
│       └── InterestedButton.tsx
│
├── backend/           ← ADMIN-ONLY (login required)
│   ├── admin/
│   │   ├── pages/     ← Admin UI pages (protected by middleware + layout)
│   │   │   ├── login/           Admin login page (the ONLY admin page without auth)
│   │   │   └── (panel)/         Protected panel (redirects to login if not signed in)
│   │   │       ├── page.tsx             Dashboard
│   │   │       ├── products/            List / create / edit products
│   │   │       ├── categories/          Manage categories
│   │   │       └── enquiries/           View customer enquiries
│   │   └── components/ ← Admin-only UI components
│   │       ├── LoginForm.tsx
│   │       ├── AdminNav.tsx
│   │       ├── ProductForm.tsx
│   │       ├── CategoryManager.tsx
│   │       ├── EnquiryControls.tsx
│   │       ├── NotificationBadges.tsx
│   │       └── ProductRowActions.tsx
│   ├── api/           ← REST API route handlers
│   │   ├── admin/     ← Admin-only endpoints (401 without session cookie)
│   │   │   ├── login/     POST – verify credentials, set session cookie
│   │   │   ├── logout/    POST – clear session cookie
│   │   │   ├── products/  GET / POST / PUT / DELETE
│   │   │   ├── categories/ GET / POST / PUT / DELETE
│   │   │   ├── enquiries/ GET / PATCH + notify sub-route
│   │   │   └── upload/    POST – image upload to Cloudinary
│   │   ├── products/  ← Public read-only endpoints (no auth needed)
│   │   └── categories/ ← Public read-only endpoints (no auth needed)
│   ├── server/        ← Server-side query helpers (Prisma calls)
│   │   ├── products.ts
│   │   ├── admin-queries.ts
│   │   ├── enquiry-service.ts
│   │   └── upload.ts
│   └── services/      ← External service integrations
│       ├── email.ts
│       ├── email-template.ts
│       ├── sms.ts
│       ├── notify.ts
│       └── types.ts
│
└── shared/            ← Code shared by both frontend and backend
    ├── lib/           ← Utilities, auth, session, validation, DB client
    │   ├── auth.ts         Admin credential check + session helpers
    │   ├── session.ts      JWT sign/verify (Edge-safe)
    │   ├── db.ts           Prisma client singleton
    │   ├── validation.ts   Zod schemas
    │   ├── utils.ts        cn() and other helpers
    │   ├── rate-limit.ts   Upload rate limiter
    │   ├── dealer.ts       Dealer contact helpers
    │   └── phone.ts        Phone number helpers
    └── config/
        └── store.ts        Store name, URL, contact info
```

## Who can see what

| URL pattern        | Who can access       | Auth required? |
|--------------------|----------------------|----------------|
| `/`                | Everyone             | ❌ No           |
| `/collections`     | Everyone             | ❌ No           |
| `/products/[id]`   | Everyone             | ❌ No           |
| `/new-arrivals`    | Everyone             | ❌ No           |
| `/about`           | Everyone             | ❌ No           |
| `/contact`         | Everyone             | ❌ No           |
| `/admin/login`     | Everyone (login form)| ❌ No           |
| `/admin/*`         | **Admin only**       | ✅ Yes (session cookie) |
| `/api/products`    | Everyone (read-only) | ❌ No           |
| `/api/categories`  | Everyone (read-only) | ❌ No           |
| `/api/admin/*`     | **Admin only**       | ✅ Yes (session cookie) |

## Running the app

```bash
# Install dependencies
npm install

# Set up the database (SQLite, no external DB needed)
npx prisma db push

# Start the development server
npm run dev
# → http://localhost:3000

# Admin panel
# → http://localhost:3000/admin
# (redirects to /admin/login if not signed in)
```

## Environment variables (.env)

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="at-least-32-random-characters-here"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD_HASH="<bcrypt hash — run: npm run hash-password>"
BROWSERSLIST_IGNORE_CONFIG=1
```
