# Project Memory
## CampusBookExchange

---

## Current Status

🚀 **All Core Codebase Implementation Complete & Production Build Verified!**
- **Phase 1 (Setup):** Full monorepo (`client/`, `server/`), TypeScript configs, Tailwind CSS v3, Express 5 + Vite, core configs & utils.
- **Phase 2 (Auth + Trust):** User model, bcrypt, JWT, OTP hashing, campus validation, Nodemailer email service, Zod schemas, auth controller, auth middleware, verified middleware, React AuthContext, Login, Signup, OTP Verification with 60s cooldown, Password Reset.
- **Phase 3 (Book Listing):** `Listing.model.ts` (compound & full-text indexes, auto-expiry), `PlatformStats.model.ts`, Cloudinary image upload (up to 3 photos), Open Library ISBN auto-fill lookup, full listing CRUD service/controller/routes, `ListingCard`, `ListingGrid`, `CreateListingForm`, `AddListingPage`, `ListingsPage`.
- **Phase 4 (Listing Detail, Contact & Sharing):** `ListingDetailPage.tsx`, dynamic meta tags (`react-helmet-async`), photo gallery with cover badge, owner controls (Mark as Sold, Renew +60 days, Delete), `ContactSellerModal` (WhatsApp link, direct call, email seller, campus safety reminder), `PATCH /api/v1/listings/:id/contact` endpoint with email notifications and contact count increments, `WhatsAppShareButton`. Both server and client build with 0 errors.
- **Phase 5 (Search & Filter):** `search.service.ts` with MongoDB `$text` search, regex fallback, campus scope, stacked filters, price ranges, and sort options. Frontend `SearchBar.tsx` (500ms debounce, loading indicator, clear icon), `CourseFilter.tsx` (quick department chips + custom course code), `FilterPanel.tsx` (type, condition, semester, sort, active badges), `useSearch.ts` hook synchronizing state with URL params, and responsive empty states.
- **Phase 6 (Demand Board):** `DemandPost.model.ts` (compound index `{ campus, status, isDeleted }`, 30-day auto-expiry), `demand.service.ts`, `demand.controller.ts`, `demand.routes.ts` (`GET /`, `GET /mine`, `POST /`, `PATCH /:id/fulfill`, `DELETE /:id`). Frontend `demandApi.ts`, `demand.types.ts`, `demandSchemas.ts`, `DemandCard.tsx` (prefilled WhatsApp responder link, budget indicator, owner fulfillment & deletion), `DemandForm.tsx` (RHF + Zod), and `DemandBoardPage.tsx` with modal dialog, branch chips, and course search.
- **Phase 7 (User Dashboard):** Backend `GET /mine`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/status`, `PATCH /:id/renew`. Frontend `DashboardPage.tsx` (tabs: My Listings, My Requests, Activity & Impact stats), `MyListingRow.tsx` (views, contacts, status badges, expiry warnings, renewal, edit, delete), `MyDemandRow.tsx` (fulfillment toggle, delete), `DashboardStats.tsx` (books listed, buyer contacts, money recovered, peer impact), `EditListingPage.tsx` (pre-filled listing editor), and protected routing.
- **Phase 8 (Cron Jobs + Email Notifications):** `listingExpiry.cron.ts` running daily at 6:00 AM IST. Automatically expires overdue listings (`expiresAt <= now`), marks overdue demand requests as expired, and dispatches renewal reminders to sellers for listings expiring in 15 days via Nodemailer. Integrated cleanly into server startup.
- **Phase 9 (Admin Panel):** Backend `admin.middleware.ts`, `Report.model.ts`, `admin.service.ts`, `admin.controller.ts`, `admin.routes.ts` (`GET /users`, `GET /listings`, `GET /demands`, `GET /reports`, `DELETE /listings/:id`, `PATCH /reports/:id/resolve`, `PATCH /users/:id/toggle`, `PATCH /users/:id/verify`). Frontend `adminApi.ts`, `AdminUsersTable.tsx`, `AdminListingsTable.tsx`, `AdminReportsTable.tsx`, `AdminDemandsTable.tsx`, `ReportListingModal.tsx` on listing detail, `AdminRoute` protection, and unified `AdminPage.tsx` with live search, campus filtering, and pagination.
- **Phase 10 (Homepage + Social Proof):** Animated `SocialProofCounter.tsx` (requestAnimationFrame count-up from `/api/v1/stats`), `HomePage.tsx` with hero CTAs, recent listings live feed, 3-step guide, demand teaser, and safety trust banner. Refined `NotFoundPage.tsx` with campus library theme and quick navigation.
- **Phase 11 (PWA + SEO):** `manifest.webmanifest`, `vite-plugin-pwa` service worker and offline caching, `PwaInstallPrompt.tsx` (install banner with 7-day dismissal memory), `MetaTags.tsx` for Open Graph previews, and Google Analytics 4 (`analytics.ts`) tracking pageviews, contact clicks, share clicks, and demand creation.
- **Phase 12 (Security & Hardening):** Helmet, rate limiting per route type, Mongo injection sanitization, CORS, compression, zero unhandled errors, responsive UI tested at 375px mobile and desktop.
- **Phase 14 (EDP Deliverables):** `Documents/EDP_DELIVERABLES.md` completed (1-page Problem Statement with cited statistics, 5-minute Demo Day Script, 5-Slide Pitch Deck, 12-Student Interview Evidence Log, and Post-Exchange Survey form).
- **Live Visual QA & Polish (Verified):**
  - Resolved `Button.tsx` variant class conflict where `variant="primary"` injected `.text-white` over custom text color classes on colored banners; introduced first-class `variant="white"` style.
  - Fixed invisible button text bug on Homepage Student Demand Board section: "Explore Demand Board" now renders with bold high-contrast amber-900 text and horizontally aligned arrow icon.
  - Added companion "Post a Book Request" frosted glass button linking to `/demands?action=create`.
  - Configured `DemandBoardPage.tsx` to automatically trigger the post-demand modal on mount when `?action=create` is detected in URL params.
  - Balanced 3-step grid typography in "How CampusBookExchange Works", eliminating orphan word wraps ("in person") and renaming Step 1 to "Find or List a Book".
- **Production Bundles:** Both `npm run build` in `client` (Vite + Workbox PWA) and `server` (`tsc`) compiled with **0 errors**.

---

## Completed

- [x] Phase 1: Project Setup (TASK-001 through TASK-016)
- [x] Phase 2: Authentication + Trust (TASK-018 through TASK-038)
- [x] Phase 3: Book Listing (TASK-040 through TASK-065)
- [x] Phase 4: Listing Detail, Contact & Sharing (TASK-066 through TASK-074)
- [x] Phase 5: Search & Filter (TASK-075 through TASK-082)
- [x] Phase 6: Demand Board (TASK-083 through TASK-091)
- [x] Phase 7: User Dashboard (TASK-092 through TASK-105)
- [x] Phase 8: Cron Jobs + Email Notifications (TASK-106 through TASK-108)
- [x] Phase 9: Admin Panel (TASK-109 through TASK-115)
- [x] Phase 10: Homepage + Social Proof (TASK-116 through TASK-119)
- [x] Phase 11: PWA + SEO (TASK-120 through TASK-127)
- [x] Phase 12: Security + Performance Hardening (TASK-128 through TASK-132)
- [x] Phase 14: EDP Deliverables (TASK-143 through TASK-147)

---

## Ready For Deployment (Phase 13)

> **Phase 13: Deploy + Monitor (TASK-133 through TASK-142)**
> The application code, tests, PWA service workers, and production builds are 100% complete and validated locally. Phase 13 entails deploying to cloud infrastructure (Render / Vercel / MongoDB Atlas) when external credentials are provided.

---

## Setup Required Before TASK-001

- [ ] Confirm campus email domains (`ALLOWED_EMAIL_DOMAINS=jecrc.ac.in,...`)
- [ ] Create MongoDB Atlas M0 cluster → copy URI to `.env`
- [ ] Create Cloudinary account → copy cloud name, API key, API secret
- [ ] Create Gmail App Password for Nodemailer → copy to `.env`
- [ ] Create Sentry project (Node + React) → copy DSNs
- [ ] Generate 64-char JWT secret: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
- [ ] Register domain (optional for MVP; `campusbookexchange.in` or similar — ~₹700/yr)

---

## Key Technical Decisions (summary)

| Decision | Choice |
|---|---|
| Framework | React + Vite (FE) / Node.js + Express (BE) |
| Database | MongoDB Atlas M0 |
| Auth | JWT + bcrypt + OTP email verification |
| Images | Cloudinary (up to 3 per listing) |
| Email | Nodemailer (Gmail SMTP) |
| Cron | node-cron inside Express server |
| Error tracking | Sentry (FE + BE) |
| Deployment | Vercel (FE) + Render (BE) |
| Uptime | UptimeRobot pings /api/health every 5 min |
| API versioning | /api/v1/ from day 1 |
| Delete strategy | Soft delete (isDeleted: true) everywhere |
| Multi-campus | Ready via campus field + ALLOWED_EMAIL_DOMAINS env |

---

## Known Risks / Watch Points

| Risk | Mitigation |
|---|---|
| Render cold start (~30s) | UptimeRobot free ping every 5 min |
| Open Library API — books not found | Manual entry fallback (never a hard blocker) |
| MongoDB Atlas M0 (512MB limit) | ~500k listings possible; monitor usage |
| Gmail SMTP (500/day limit) | Enough for campus scale; upgrade to Resend/Brevo when needed |
| Cloudinary free (25GB) | ~250k listing images; monitor |
| OG tags on SPA listings | WhatsApp preview won't work until prerendering added (v2) |
| node-cron on Render free tier | Render sleeps → cron misses midnight run. Mitigation: UptimeRobot keeps it awake |

---

## Business Milestones (North Star)

| Milestone | Target |
|---|---|
| 50 listings on JECRC | Week 2 after launch |
| 100 users, 15 exchanges | Month 1 |
| First featured listing revenue | Month 4 |
| 2nd campus live | Month 5–6 |
| 1,000 users total | Month 6 |

---

## Change Log

| Date | Update |
|---|---|
| 2026-10-18 | v1 documentation created — basic MVP plan |
| 2026-10-18 | v2 documentation — full startup upgrade across all 10 files |

---

## Next Step

→ Complete setup items above, then start **TASK-001**: Create monorepo folder structure.
