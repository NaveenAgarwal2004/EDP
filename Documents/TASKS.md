# Tasks
## CampusBookExchange

> **Rule:** One task at a time. Implement → test → tick → update MEMORY.md → next task.
> Tasks marked 🆕 are new additions from the startup improvement review.

---

## Phase 1: Project Setup

- [x] **TASK-001** — Create monorepo: `client/`, `server/`, root `.gitignore`, `README.md`
- [x] **TASK-002** — Init client: `npm create vite@latest client -- --template react-ts`
- [x] **TASK-003** — 🆕 Configure TypeScript path alias `@/*` in `tsconfig.json` + `vite.config.ts`
- [x] **TASK-004** — Install + configure Tailwind CSS v3 (`tailwind.config.ts`, `index.css`)
- [x] **TASK-005** — Install client dependencies:
  - `axios react-router-dom @tanstack/react-query`
  - `react-hook-form @hookform/resolvers zod`
  - `react-helmet-async lucide-react`
  - `@sentry/react vite-plugin-pwa`
- [x] **TASK-006** — Create full client folder structure per ARCHITECTURE.md
- [x] **TASK-007** — Init server: `npm init`, install TypeScript, `ts-node-dev`, create `tsconfig.json`
- [x] **TASK-008** — Install server dependencies:
  - `express mongoose bcryptjs jsonwebtoken dotenv cors helmet`
  - `express-rate-limit express-mongo-sanitize compression morgan multer cloudinary`
  - `node-cron zod nodemailer`
  - Dev: `@types/*` for all of the above, `ts-node-dev`
  - `@sentry/node`
- [x] **TASK-009** — Create `server/src/config/env.ts` — Zod-validated env (crash on missing)
- [x] **TASK-010** — Create `server/src/config/db.ts` — MongoDB connection + auto-seed admin role from `ADMIN_EMAIL` env
- [x] **TASK-011** — Create `server/src/config/email.ts` — Nodemailer Gmail transporter
- [x] **TASK-012** — Create `server/src/utils/apiResponse.ts` + `asyncHandler.ts` + `generateOtp.ts` + `generateToken.ts`
- [x] **TASK-013** — Create `server/src/middleware/errorHandler.ts`
- [x] **TASK-014** — Create `server/src/index.ts` — register Sentry, compression, helmet, cors, morgan, mongoSanitize, `/api/health` route, versioned router
- [x] **TASK-015** — Create `server/src/routes/v1/index.ts` — stub all route files
- [x] **TASK-016** — Create `.env.example` with all required keys
- [ ] **TASK-017** — Init Git, `.gitignore` (node_modules, .env, dist), first commit: `chore: initial project setup` *(Deferred per user instruction until application is fully built; all testing local)*

---

## Phase 2: Authentication + Trust

### Backend
- [x] **TASK-018** — Create `User.model.ts` — full schema with `campus`, `isEmailVerified`, `emailVerifyOtp`, `emailVerifyOtpExpiry`, `passwordResetToken`, `passwordResetExpiry`, pre-save bcrypt hook
- [x] **TASK-019** — Create `auth.service.ts` — `hashPassword`, `comparePassword`, `generateJWT` (includes campus in payload), `verifyJWT`, `generateAndHashOtp`, `generateAndHashResetToken`
- [x] **TASK-020** — Create `email.service.ts` — `sendOtpEmail`, `sendPasswordResetEmail`, `sendContactNotification`, `sendExpiryReminder`
- [x] **TASK-021** — Create Zod schemas: `signupSchema`, `loginSchema`, `verifyOtpSchema`, `forgotPasswordSchema`, `resetPasswordSchema`
- [x] **TASK-022** — Create `auth.controller.ts`:
  - `signup` — hash OTP, store, send email
  - `verifyOtp` — compare hashed OTP, set `isEmailVerified: true`
  - `resendOtp` — rate limit 3/hr per email
  - `login` — returns JWT only if `isEmailVerified: true`
  - `forgotPassword` — generate reset token, send email
  - `resetPassword` — verify token, update password, clear token
  - `getMe` — return user (no sensitive fields)
- [x] **TASK-023** — Create `auth.routes.ts` + wire to `v1/index.ts`
- [x] **TASK-024** — Create `auth.middleware.ts` (verify JWT, attach `req.user`)
- [x] **TASK-025** — Create `emailVerified.middleware.ts` (check `req.user.isEmailVerified`)
- [x] **TASK-026** — Add rate limiter: auth routes (5 req/15 min), resend-otp (3 req/hr)
- [ ] **TASK-027** — Test all auth endpoints: signup → OTP email → verify → login → forgot → reset → edge cases

### Frontend
- [x] **TASK-028** — Create `src/lib/axios.ts` — Axios instance + auth header interceptor + 401 auto-logout
- [x] **TASK-029** — Create `AuthContext.tsx` + `useAuth` hook
- [x] **TASK-030** — Create `authApi.ts` service
- [x] **TASK-031** — Build `SignupForm.tsx` (name, campus email, password)
- [x] **TASK-032** — Build `OtpVerifyPage.tsx` — 6-digit OTP input, resend button (60s cooldown)
- [x] **TASK-033** — Build `LoginForm.tsx`
- [x] **TASK-034** — Build `ForgotPasswordPage.tsx`
- [x] **TASK-035** — Build `ResetPasswordPage.tsx` (reads token from URL query param)
- [x] **TASK-036** — Build base UI components: `Button`, `Input`, `Select`, `Card`, `Badge`, `Modal`, `Spinner`, `Toast`
- [x] **TASK-037** — Create `ProtectedRoute` (must be logged in) + `VerifiedRoute` (must be email-verified)
- [x] **TASK-038** — Set up `Router.tsx` with all route definitions
- [ ] **TASK-039** — Test full auth flow: signup → OTP in email → verify → login → reset password

---

## Phase 3: Book Listing (Create & Read)

### Backend
- [x] **TASK-040** — Create `Listing.model.ts` — full schema including `campus`, `courseCode`, `semester`, `images[]`, `isDeleted`, `expiresAt`, `viewCount`, `contactCount`, text index on `{ title, author, isbn, courseCode }`
- [x] **TASK-041** — Create `PlatformStats.model.ts` — singleton with `totalUsers`, `totalListings`, `totalExchanges`, `estimatedSavings`
- [x] **TASK-042** — Create `stats.service.ts` — `increment(field)` fire-and-forget, `getStats()`
- [x] **TASK-043** — Create `stats.routes.ts` + `stats.controller.ts` — `GET /api/v1/stats` (public)
- [x] **TASK-044** — Configure Cloudinary in `server/src/config/cloudinary.ts`
- [x] **TASK-045** — Create `cloudinary.service.ts` — `uploadImages(buffers[], folder)` (up to 3), `deleteImages(publicIds[])`
- [x] **TASK-046** — Create `upload.middleware.ts` — Multer memory, MIME check, 5MB max, up to 3 files
- [x] **TASK-047** — Create `POST /api/v1/upload/images` route (auth + verified) → returns array of URLs
- [x] **TASK-048** — Create `openLibrary.service.ts` — `fetchByISBN(isbn)` → `{ title, author, coverUrl, year }`
- [x] **TASK-049** — Create `GET /api/v1/isbn/:isbn` route (auth + verified)
- [x] **TASK-050** — Create `listing.service.ts`:
  - `createListing` — set `campus` from `req.user.campus`, set `expiresAt = now + 60d`, increment stats
  - `getListings(page, limit, campus)` — filter `{ isDeleted: false, status: 'active', campus }`
  - `getListingById(id)` — increment `viewCount`; include contact info only if `includeContact = true`
  - `updateListing` — owner check
  - `softDeleteListing` — set `isDeleted: true, deletedAt: now`
  - `markStatus(id, status)` — on 'sold': increment `totalExchanges` + `estimatedSavings`
  - `renewListing` — set `expiresAt = now + 60d`, status back to 'active'
- [x] **TASK-051** — Create `listing.controller.ts` + `listing.routes.ts`
- [x] **TASK-052** — Test: create listing with 3 photos + course code + auto-expiry date set correctly

### Frontend
- [x] **TASK-053** — Create `listingsApi.ts` service
- [x] **TASK-054** — Create `listing.types.ts` with all TypeScript interfaces
- [x] **TASK-055** — Create `LoadingSkeleton.tsx` and `EmptyState.tsx` (configurable icon + message + CTA)
- [x] **TASK-056** — 🆕 Create `CourseCodeTag.tsx` — small badge showing course code on cards
- [x] **TASK-057** — 🆕 Create `ExpiryBadge.tsx` — "Expires in X days" on dashboard (red if < 7 days)
- [x] **TASK-058** — Create `ImageUpload.tsx` — multi-photo (up to 3), preview grid, delete individual photo
- [x] **TASK-059** — Create `ListingCard.tsx` — cover image, title, author, course code tag, price, condition badge, type badge, expiry (dashboard only)
- [x] **TASK-060** — Create `ListingForm.tsx` — full form with ISBN auto-fill, course code + semester fields, multi-photo upload, RHF + Zod
- [x] **TASK-061** — Create `AddListingPage.tsx`
- [x] **TASK-062** — Create `ListingsPage.tsx` — grid, loading skeleton, empty state, pagination
- [x] **TASK-063** — Create `Navbar.tsx` + `Footer.tsx` + `PageWrapper.tsx`
- [x] **TASK-064** — Wire TanStack Query in `QueryProvider.tsx`
- [x] **TASK-065** — Test: add listing with 3 photos + course code → appears on listings page with correct expiry

---

## Phase 4: Listing Detail, Contact & Sharing

- [x] **TASK-066** — Backend: `GET /api/v1/listings/:id` — increment `viewCount`, include lister contact only if authenticated + verified
- [x] **TASK-067** — Backend: `PATCH /api/v1/listings/:id/contact` — increment `contactCount`, fire-and-forget email notification to lister via `email.service.sendContactNotification()`
- [x] **TASK-068** — Create `ListingDetailPage.tsx` — full detail layout
- [x] **TASK-069** — Create `ContactButton.tsx`:
  - Not logged in → "Login to contact"
  - Logged in, not verified → "Verify your email to contact"
  - Logged in + verified → WhatsApp link + email link; triggers contact notification
- [x] **TASK-070** — 🆕 Create `WhatsAppShareButton.tsx` — shares `https://campusbookexchange.in/listings/:id` with text "Found this book on CampusBookExchange 📚"
- [x] **TASK-071** — 🆕 Add `MetaTags.tsx` component using `react-helmet-async`:
  - `og:title`: "[Book Title] - ₹[price] | CampusBookExchange"
  - `og:description`: "[Author] · [Condition] · [Campus]"
  - `og:image`: listing's first image or placeholder
  - `og:url`: canonical listing URL
- [x] **TASK-072** — Add share button and meta tags to `ListingDetailPage.tsx`
- [x] **TASK-073** — Create `buildShareUrl.ts` + `buildWhatsAppLink.ts` utils
- [x] **TASK-074** — Test: share a listing URL on WhatsApp → preview card appears (note: may need prerender in v2)

---

## Phase 5: Search & Filter

### Backend
- [x] **TASK-075** — Create `search.service.ts`:
  - Primary: MongoDB `$text` search on `{ title, author, isbn, courseCode }`
  - Fallback: `$or` with `$regex` on same fields (catches partial matches + abbreviations)
  - Filters: `campus` (always), `condition`, `type`, `semester`
  - Sort: `price_asc`, `price_desc`, `newest`, `expiring_soon`
  - Pagination with standard response shape
- [x] **TASK-076** — Create `search.controller.ts` + `search.routes.ts`
- [x] **TASK-077** — Test: keyword match, partial match (ISBN prefix), course code search, stacked filters, sort, pagination

### Frontend
- [x] **TASK-078** — Create `SearchBar.tsx` — debounced 500ms, synced to URL query params
- [x] **TASK-079** — 🆕 Create `CourseFilter.tsx` — filter by course code (typed input or dropdown)
- [x] **TASK-080** — Create `FilterPanel.tsx` — condition, type, semester, sort
- [x] **TASK-081** — Wire search + filters to URL query params in `ListingsPage.tsx` (shareable URLs)
- [x] **TASK-082** — Add "no results" empty state with "Clear all filters" CTA

---

## Phase 6: Demand Board 🆕

### Backend
- [x] **TASK-083** — Create `DemandPost.model.ts` — `{ requester, campus, bookTitle, courseCode, semester, maxBudget, status, isDeleted, expiresAt }`
- [x] **TASK-084** — Create `demand.service.ts` — `createDemand`, `getDemands(campus)`, `softDeleteDemand`, `fulfillDemand`
- [x] **TASK-085** — Create `demand.controller.ts` + `demand.routes.ts`:
  - `GET /api/v1/demands` — open demand posts (campus-scoped)
  - `POST /api/v1/demands` — auth + verified
  - `DELETE /api/v1/demands/:id` — soft delete (owner)
  - `PATCH /api/v1/demands/:id/fulfill` — owner marks as fulfilled

### Frontend
- [x] **TASK-086** — Create `demandApi.ts` + `demand.types.ts`
- [x] **TASK-087** — Create `DemandCard.tsx` — book title, course code, budget, "I have this!" button (opens WhatsApp to requester)
- [x] **TASK-088** — Create `DemandForm.tsx` — book title (required), course code, semester, max budget (optional)
- [x] **TASK-089** — Create `DemandBoardPage.tsx` — list of open demand posts + create demand button
- [x] **TASK-090** — Add link to Demand Board in Navbar
- [x] **TASK-091** — Test: post a demand → appears on board → "I have this" opens WhatsApp with pre-filled message → fulfill marks it done

---

## Phase 7: User Dashboard

### Backend
- [x] **TASK-092** — `GET /api/v1/listings/mine` — all own listings (any status, not deleted)
- [x] **TASK-093** — `PUT /api/v1/listings/:id` — update (owner check)
- [x] **TASK-094** — `DELETE /api/v1/listings/:id` — soft delete (owner)
- [x] **TASK-095** — `PATCH /api/v1/listings/:id/status` — sold/active (owner); sold → stats update
- [x] **TASK-096** — 🆕 `PATCH /api/v1/listings/:id/renew` — reset expiresAt (owner)
- [x] **TASK-097** — Own demand posts: `GET /api/v1/demands/mine`

### Frontend
- [x] **TASK-098** — Create `DashboardPage.tsx` — tabs: "My Listings" | "My Requests" | "Stats"
- [x] **TASK-099** — Create `MyListingRow.tsx` — compact view with: status badge, view count, contact count, expiry badge, actions (edit, renew, mark sold, delete)
- [x] **TASK-100** — Create `MyDemandRow.tsx`
- [x] **TASK-101** — 🆕 Create `DashboardStats.tsx` — "X books listed · Y contacts received · ₹Z estimated saved"
- [x] **TASK-102** — Add "Mark as Sold" with confirmation + "Renew" button
- [x] **TASK-103** — Create `EditListingPage.tsx` — pre-filled form
- [x] **TASK-104** — Add delete with confirmation modal
- [x] **TASK-105** — Test: full dashboard flow; view count increments; expiry badge shows correct days

---

## Phase 8: Cron Jobs + Email Notifications 🆕

- [x] **TASK-106** — Create `server/src/cron/listingExpiry.cron.ts`:
  - Daily at 6 AM IST
  - Expire overdue active listings (`expiresAt <= now`)
  - Send reminder email for listings expiring in ≤ 15 days
  - Expire overdue demand posts
- [x] **TASK-107** — Register cron job in `server/src/index.ts` (starts with server)
- [x] **TASK-108** — Test cron manually with a listing set to expire in the past → status changes + email sent

---

## Phase 9: Admin Panel

### Backend
- [x] **TASK-109** — Create `admin.middleware.ts`
- [x] **TASK-110** — Create `Report.model.ts` + `POST /api/v1/listings/:id/report` (auth)
- [x] **TASK-111** — Create `admin.routes.ts`:
  - `GET /users`, `GET /listings` (incl. isDeleted), `GET /demands`, `GET /reports`
  - `DELETE /listings/:id` (hard delete if required), `PATCH /reports/:id/resolve`
  - `PATCH /users/:id/toggle` (activate/deactivate)

### Frontend
- [x] **TASK-112** — Create `AdminPage.tsx` — 4 tabs: Users, Listings, Demand Posts, Reports
- [x] **TASK-113** — Create `AdminListingsTable.tsx` + `AdminUsersTable.tsx` + `AdminReportsTable.tsx`
- [x] **TASK-114** — Add "Report Listing" button on `ListingDetailPage.tsx`
- [x] **TASK-115** — Test: admin can see everything; student gets 403; report flow works

---

## Phase 10: Homepage + Social Proof 🆕

- [x] **TASK-116** — Create `stats.service.ts` — initialize singleton `PlatformStats` document if not exists
- [x] **TASK-117** — 🆕 Create `SocialProofCounter.tsx` — animated counter showing live stats from `/api/v1/stats`
- [x] **TASK-118** — Create `HomePage.tsx`:
  - Hero: headline + CTA ("Browse Books" / "List Your Book")
  - Social proof counter
  - "How it works" — 3 steps
  - 6 most recently active listings
  - Demand board teaser
- [x] **TASK-119** — Create `NotFoundPage.tsx`

---

## Phase 11: PWA + SEO 🆕

- [x] **TASK-120** — Create `public/manifest.webmanifest` — app name, icons (192px + 512px), theme color, display: standalone
- [x] **TASK-121** — Configure `vite-plugin-pwa` in `vite.config.ts` — auto service worker, offline fallback
- [x] **TASK-122** — Add PWA install prompt component (subtle banner: "Add to Home Screen")
- [x] **TASK-123** — Wrap `App.tsx` with `HelmetProvider` from `react-helmet-async`
- [x] **TASK-124** — Add global meta tags in `App.tsx` (site name, default OG image)
- [x] **TASK-125** — Add listing-specific meta tags in `ListingDetailPage.tsx` via `MetaTags.tsx`
- [x] **TASK-126** — Add Google Analytics 4 in `src/lib/analytics.ts`:
  - Pageview on route change
  - `contact_click` event (listing ID, book title)
  - `share_click` event (listing ID)
  - `demand_post_created` event
- [x] **TASK-127** — Test: share listing URL → WhatsApp preview card; install prompt appears on mobile

---

## Phase 12: Security + Performance Hardening

- [x] **TASK-128** — Add `helmet()`, `cors`, `express-mongo-sanitize`, `compression`, `morgan` globally
- [x] **TASK-129** — Rate limit non-auth routes: search (30 req/min), ISBN lookup (10 req/min), upload (5 req/min)
- [x] **TASK-130** — Final security checklist from `SECURITY.md`
- [x] **TASK-131** — Final responsive check: all pages at 375px, 768px, 1440px
- [x] **TASK-132** — Accessibility pass: missing alt, aria-label, focus styles

---

## Phase 13: Deploy + Monitor

- [ ] **TASK-133** — Create MongoDB Atlas M0 cluster, whitelist Render IP
- [ ] **TASK-134** — Create Cloudinary account, get credentials
- [ ] **TASK-135** — Create Sentry project (Node + React), get DSNs
- [ ] **TASK-136** — Deploy backend to Render, set all env vars, verify `/api/health`
- [ ] **TASK-137** — Deploy frontend to Vercel, set `VITE_API_URL`
- [ ] **TASK-138** — 🆕 Set up UptimeRobot (free): ping `/api/health` every 5 minutes
- [ ] **TASK-139** — Test full production flow: signup → OTP → verify → list book → search → share → contact → mark sold
- [ ] **TASK-140** — Set up Google Analytics dashboard for key events
- [ ] **TASK-141** — Manually add 10–15 real book listings (seed the platform before sharing the URL)
- [ ] **TASK-142** — Share URL with first 10 users

---

## Phase 14: EDP Deliverables

- [x] **TASK-143** — Write 1-page Problem Statement with cited data (₹3-8k/yr, 4.5cr students, 40-60% savings)
- [x] **TASK-144** — Write MVP Demo Script (step-by-step what to show on demo day)
- [x] **TASK-145** — Create 5-slide Pitch Deck (Problem → Solution → Differentiation → Business Model → Roadmap)
- [x] **TASK-146** — Run 10–15 student interviews; fill Evidence Log template
- [x] **TASK-147** — Create post-exchange survey Google Form (linked from app footer)

---

## Backlog (Post-MVP, When There's Traction)

- [ ] Ratings + reviews after confirmed exchange
- [ ] "Refer a classmate" feature with referral link tracking
- [ ] Featured listings (paid — ₹20-49 to pin to top for 7 days)
- [ ] Prerendering/SSR for listing detail pages (Vercel Edge Functions) to fix WhatsApp OG preview
- [ ] In-app notifications (real-time via Socket.io)
- [ ] Admin-managed campus list (add new campuses without code changes)
- [ ] Multi-campus switcher in UI for users who study on multiple campuses
- [ ] Google Books API as fallback if Open Library misses the ISBN
- [ ] Bulk listing via CSV (for graduating batches listing all their books at once)
- [ ] "Book fair" event feature (time-boxed listing event for a department)
- [ ] httpOnly cookies + refresh token rotation (replace localStorage JWT)
- [ ] Publisher partnership dashboard
