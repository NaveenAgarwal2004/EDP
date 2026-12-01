# Architecture
## CampusBookExchange V2
**Tagline:** *Beyond books. Beyond semesters.*

---

## Tech Stack (Actual Repository Versions)

| Layer | Technology | Notes |
|---|---|---|
| **Frontend** | React 19 (`19.3.1`) + TypeScript (`~6.0.2`) + Vite (`^8.3.0`) | Path aliases (`@/*`), `"strict": true` enforced in Phase 1 |
| **Styling** | Tailwind CSS v3 (`^3.4.19`) + `lucide-react` | `#4F46E5` primary, `#F8FAFC` background, `Inter` |
| **Server State** | TanStack Query v5 (`^5.104.4`) | Caching, loading/error states, invalidation |
| **Forms & Validation** | React Hook Form (`^7.90.0`) + Zod (`^3.25.76`) | Type-safe schema validation |
| **Routing & SEO** | React Router (`^7.18.4`) + `react-helmet-async` | Protected/Verified/Admin guards, OG tags |
| **PWA** | `vite-plugin-pwa` (`^2.0.0`) | Manifest + Workbox service worker |
| **Backend** | Node.js + Express 5 (`^5.3.0`) + TypeScript (`^7.0.2`) + `tsx` | All API routes under `/api/v1/` |
| **Database** | MongoDB Atlas (M0 free) + Mongoose (`^9.11.2`) | Campus-scoped compound & text indexes |
| **Auth** | JWT (`jsonwebtoken ^9.0.3`) + `bcryptjs (^3.0.3)` | Email OTP (`@jecrcu.edu.in`), session revocation check |
| **Email** | Nodemailer (`^10.1.6`) via Gmail SMTP *(swappable)* | OTP, password reset, notifications, expiry reminders |
| **Scheduler** | `node-cron (^4.6.0)` | Daily expiry + duplicate-safe reminders (`Asia/Kolkata`) |
| **File Storage** | Cloudinary (`^2.11.0`) + Multer (`^2.4.0`) | Images + signature-validated protected resources |
| **External APIs** | Open Library Books API; Optional provider-independent AI | ISBN lookup + manual fallback |
| **Error Tracking & Ops** | Sentry (`@sentry/react`, `@sentry/node ^11.8.0`), Morgan, Compression, Helmet | HTTP security & observability |
| **Testing** | Vitest + Supertest + `mongodb-memory-server` + RTL *(Phase 1)*; Playwright *(Phase 11)* | Real integration & UI verification |
| **Deploy** | Vercel (FE) + Render (BE) + GitHub Actions CI | UptimeRobot keeps Render warm |

---

## System Architecture

```
┌───────────────────────────────────────────────────────────┐
│                  Student (Browser / PWA)                  │
│         React 19 SPA on Vercel + react-helmet-async       │
│         TanStack Query + React Router 7 + Sentry (FE)     │
└─────────────────────────┬─────────────────────────────────┘
                          │  HTTPS (Axios /api/v1/*)
                          ▼
┌───────────────────────────────────────────────────────────┐
│           Express 5 Server on Render (/api/v1/*)          │
│                                                           │
│   helmet · cors · compression · express.json · morgan     │
│   in-place mongoSanitize · rateLimiter                    │
│   auth.middleware (DB active/revocation) · emailVerified  │
│   admin.middleware · entitlement.middleware · validate    │
│                                                           │
│   Routes → Controllers → Services → Models                │
│   Sentry.setupExpressErrorHandler → errorHandler          │
└──────────────┬─────────────────────────┬──────────────────┘
               │                         │
       ┌───────┴────────┐    ┌───────────┴──────────┐
       │  MongoDB Atlas  │    │   External Adapters   │
       │  (Database)     │    │                       │
       │                 │    │  Cloudinary (media)   │
       │  node-cron runs │    │  Open Library (ISBN)  │
       │  inside server  │    │  Email transport      │
       └─────────────────┘    │  Optional AI adapter  │
                              └───────────────────────┘
```

---

## API Versioning & Route Map

All API routes live under `/api/v1/` (except `/api/health`).

### Implemented in V1 (`server/src/routes/v1/`)
- `/api/v1/auth` — `signup`, `verify-otp`, `resend-otp`, `login`, `forgot-password`, `reset-password`, `me` *(Phase 1 adds `/profile`, `/privacy`, `/account`)*
- `/api/v1/listings` — `GET /`, `GET /mine`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/status`, `PATCH /:id/renew`, `PATCH /:id/contact`, `POST /:id/report`
- `/api/v1/demands` — `GET /`, `GET /mine`, `POST /`, `PATCH /:id/fulfill`, `DELETE /:id`
- `/api/v1/search` — `GET /`
- `/api/v1/isbn` — `GET /:isbn`
- `/api/v1/upload` — `POST /images`
- `/api/v1/stats` — `GET /`
- `/api/v1/admin` — `/users`, `/users/:id/toggle`, `/users/:id/verify`, `/listings`, `/listings/:id`, `/demands`, `/reports`, `/reports/:id/resolve`
- `/api/health` — `{ status: 'ok', ts }`

### Proposed V2 Route Additions (Phases 3–10)
- **Marketplace V2 & Rentals (Phase 3):** `POST/DELETE /listings/:id/bookmark`, `GET /listings/saved`, `POST /listings/:id/confirm-exchange`, `POST /rentals`, `GET /rentals/mine`, `PATCH /rentals/:id/status`
- **Mentorship (Phase 4):** `GET /mentors`, `POST/PATCH /mentors/profile`, `GET /mentors/:id`, `GET/PUT /mentors/:id/availability`, `POST /sessions`, `GET /sessions/mine`, `PATCH /sessions/:id/status`, `POST /sessions/:id/review`
- **Academic Resources (Phase 5):** `GET /resources`, `POST /resources`, `GET /resources/:id`, `GET /resources/:id/download`, `POST /resources/:id/bookmark`, `POST /resources/:id/report`
- **Campus Guide (Phase 6):** `GET /campus-guide`, `POST /campus-guide`, `PATCH /campus-guide/:id/helpful`, `POST /campus-guide/:id/correction`
- **Subscriptions / Campus Plus (Phase 7):** `GET /subscriptions/plans`, `GET /subscriptions/me`, `POST /admin/memberships/grant`
- **Notifications (Phase 9):** `GET /notifications`, `PATCH /notifications/:id/read`

---

## Repository Structure (V1 Current + V2 Extensions)

```
EDP/
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── manifest.webmanifest
│   │   └── icons/                   # icon-192x192.png, icon-512x512.png (Phase 1)
│   ├── src/
│   │   ├── app/                     # App.tsx, QueryProvider.tsx, Router.tsx
│   │   ├── components/{ui,common,layout}/
│   │   ├── features/
│   │   │   ├── auth/                # Implemented (Phase 1 adds profile/privacy UI)
│   │   │   ├── listings/            # Implemented (Phase 3 adds bookmarks/donate)
│   │   │   ├── demands/             # Implemented (Phase 3 adds matching)
│   │   │   ├── search/              # Implemented
│   │   │   ├── dashboard/           # Implemented (Phase 9 consolidates V2 tabs)
│   │   │   ├── admin/               # Implemented (Phase 10 extends incrementally)
│   │   │   ├── rentals/             # Proposed (Phase 3)
│   │   │   ├── mentorship/          # Proposed (Phase 4)
│   │   │   ├── resources/           # Proposed (Phase 5)
│   │   │   ├── campus-guide/        # Proposed (Phase 6)
│   │   │   ├── subscriptions/       # Proposed (Phase 7)
│   │   │   └── notifications/       # Proposed (Phase 9)
│   │   ├── hooks/, lib/, pages/, types/, utils/
│   └── tests/                       # Proposed (Phase 1+)
│
├── server/
│   ├── src/
│   │   ├── config/                  # db.ts, cloudinary.ts, email.ts, env.ts
│   │   ├── controllers/
│   │   ├── cron/                    # listingExpiry.cron.ts
│   │   ├── integrations/{ai,email,storage}/  # Proposed adapters (Phases 5 & 8)
│   │   ├── middleware/              # auth, emailVerified, admin, entitlement (P7), upload, validate, rateLimiter, errorHandler
│   │   ├── models/                  # V1: User, Listing, DemandPost, PlatformStats, Report + V2 models per phase
│   │   ├── routes/v1/
│   │   ├── schemas/                 # Zod request validators (also referred to as validators/)
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── index.ts
│   └── tests/                       # Proposed (Phase 1+)
│
├── .github/workflows/               # CI pipeline (Phase 1)
└── Documents/                       # Specs + IMPLEMENTATION_PLAN_V2.md
```

---

## Core Architectural Rules
1. **Strict Layering:** `Routes → Controllers → Services → Models` (no DB queries inside controllers).
2. **Express 5 Compatibility:** Use in-place `mongoSanitize.sanitize(req.body/params/query)` rather than `app.use(mongoSanitize())` because `req.query` is read-only in Express 5.
3. **Server-Side Campus Scoping:** Authenticated endpoints derive campus from `req.user.campus` (validated against DB), never allowing `?campus=` query overrides (admin endpoints exempt).
4. **Soft Delete & Retention:** User content and account deletion use `isDeleted: true` / `deletedAt` (with PII anonymization on account deletion).
5. **Confirmed Metrics Only:** Do not equate contact clicks with completed exchanges or display hardcoded fallback counters.
6. **Atomic Concurrency Controls:** Rental bookings, mentorship slot bookings, and session credit debits must use atomic DB conditions/updates to prevent double-booking or negative balances.
