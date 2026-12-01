# CampusBookExchange V2 — Master Implementation Plan
**Tagline:** *Beyond books. Beyond semesters.*  
**Branch:** `feature/campus-v2` (branched from `main` at `7d469cc`; `main` preserved untouched)  
**Team:** Visionary 5 | MCA E1 | JECRC University  
**Approach:** Incremental upgrade of existing MERN modular monolith (no rewrite)  
**Constraint:** Zero upfront cash expenditure wherever feasible  
**Last Updated:** 2026-12-01 (Phase 0 Baseline Complete)

---

## 1. Executive Summary & Status Legend

This document is the authoritative Phase 0 baseline audit and file-level implementation plan for upgrading **CampusBookExchange** from V1 (textbook marketplace MVP) to **V2** (campus-verified academic ecosystem: Marketplace V2 + Rentals, Senior-Junior Mentorship Hub, Academic Resource Library, Campus Guide, Campus Plus Pilot, Selective AI, Unified Dashboard, and Extended Admin/Moderation).

Status classifications used across all V2 documentation:
- **Implemented:** Code exists on disk and compiles.
- **Tested:** Verified by automated tests and/or verified live execution.
- **Proposed:** Planned for upcoming V2 phases; not yet built.
- **Blocked / Limitation:** External, platform, or operational constraint requiring explicit mitigation.

> All prices, targets, unit economics, and timelines in V2 specifications are **unvalidated hypotheses** until tested in campus pilots. Do not represent projections as actual results.

---

## 2. Phase 0 — Baseline Audit Report

### 2.1 Environment & Baseline Verification Commands
Verified on **Node `v22.19.0`**, **npm `11.11.0`**, branch `main` (`7d469cc`):

| Check | Command | Exit Code | Observed Result |
|---|---|---|---|
| Secret tracking | `git ls-files \| Select-String -Pattern '\.env'` | `0` | Only `.env.example` templates are tracked (`server/.env` and `client/.env` are gitignored). |
| Server clean install | `cd server; npm ci` | `0` | Installed 246 packages in ~1m (deprecated transitive warnings: `inflight@1.0.6`, `rimraf@2.7.1`, `glob@7.2.3`). |
| Server build & typecheck | `cd server; npm run build && npx tsc --noEmit` | `0` | 0 TypeScript errors. |
| Server tests | `cd server; npm test` (`jest --passWithNoTests`) | `1` | **FAIL:** `'jest' is not recognized as an internal or external command` (`jest` is not installed and 0 test files exist). |
| Client clean install | `cd client; npm ci` | `0` | Installed 444 packages in ~2m (deprecated warning: `glob@11.1.0`). |
| Client build & typecheck | `cd client; npm run build && npx tsc --noEmit` | `0` | 2407 modules built (`dist/assets/index-DPfCAcOc.js` `648.81 kB` > 500 kB chunk warning); `vite-plugin-pwa` generated `dist/sw.js`. |
| Client lint | `cd client; npm run lint` (`oxlint`) | `0` | 0 errors, **12 warnings** across 112 files (`react/purity`, `react/set-state-in-effect`, `react/incompatible-library`, `react/only-export-components`, `eslint/no-unused-expressions`). |
| Client tests | *(none configured)* | N/A | No test script, Vitest, React Testing Library, or Playwright installed. |

### 2.2 Actual Package Versions (Verified in `node_modules` / Lockfiles)
Docs previously listed React 18 and React Router v6. Actual repository versions:

| Layer | Package | Installed / Specified Version |
|---|---|---|
| Client UI | `react`, `react-dom` | `19.3.1` (`^19.2.8`) |
| Client Routing | `react-router-dom` | `^7.18.4` |
| Client Build / PWA | `vite`, `vite-plugin-pwa` | `8.3.4`, `^2.0.0` |
| Client Styling | `tailwindcss`, `lucide-react` | `^3.4.19`, `^1.59.0` |
| Client State / Forms | `@tanstack/react-query`, `react-hook-form`, `zod` | `^5.104.4`, `^7.90.0`, `3.25.76` |
| Client Tooling | `typescript`, `oxlint`, `@sentry/react` | `6.0.3` (`~6.0.2`), `^1.81.0`, `^11.8.0` |
| Server Runtime | `express`, `mongoose`, `zod` | `5.3.0`, `9.11.2`, `4.6.7` |
| Server Auth / Sec | `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize` | `^3.0.3`, `^9.0.3`, `^8.3.0`, `^2.8.6`, `^8.7.1`, `^2.2.0` |
| Server Jobs / Media / Mail | `node-cron`, `multer`, `cloudinary`, `nodemailer`, `@sentry/node` | `^4.6.0`, `^2.4.0`, `^2.11.0`, `^10.1.6`, `^11.8.0` |
| Server Tooling | `typescript`, `tsx`, `ts-node-dev` *(broken with TS 7)* | `7.0.2`, `^4.23.15`, `^2.0.0` |

### 2.3 Security Vulnerabilities & Authorization Defects Found
1. **Unauthenticated Phone Leak (`server/src/services/demand.service.ts`):** `GET /api/v1/demands` uses `optionalAuth` and populates `requester` with `'name campus phone'` (line 74), exposing student phone numbers publicly to unauthenticated requests.
2. **Campus Isolation Bypass (`listing.controller.ts`, `demand.controller.ts`, `search.controller.ts`, `listing.service.ts`):** List/search endpoints prioritize `req.query.campus` over `req.user?.campus`, and `getListingById` / `contactSellerHandler` do not enforce campus isolation at all — allowing cross-campus listing reads and contact access by ID.
3. **Suspended Users & Password Resets Do Not Revoke JWTs (`auth.middleware.ts`, `User.model.ts`, `auth.controller.ts`):** `requireAuth` only verifies the JWT signature (`7d` expiry) without checking DB `isActive`, `isDeleted`, or `passwordChangedAt`. Suspended users retain API access, password resets do not revoke active tokens, and stale `isEmailVerified` claims persist inside the JWT payload.
4. **OTP in Email Subject & Inconsistent Reset Expiry (`email.service.ts`, `auth.controller.ts`):** `sendOtpEmail` embeds `${otp}` in the subject line (violates `SECURITY.md`); `sendOtpEmail` and `sendPasswordResetEmail` swallow SMTP errors silently; `forgotPassword` sets 1 hour expiry instead of 30 minutes.
5. **Email Domain & Campus Spoofing (`auth.service.ts`, `auth.controller.ts`, `client/src/features/auth/schemas/authSchemas.ts`):** `resolveCampusFromEmail` ignores email domain and returns `DEFAULT_CAMPUS_NAME`; `signup` accepts arbitrary `req.body.campus` overrides; client schema allows any `.ac.in`/`.edu.in`/`.edu` domain; UI copy still says `@jecrc.ac.in` instead of `@jecrcu.edu.in`.
6. **File Upload & Image URL Validation (`upload.middleware.ts`, `listing.schema.ts`):** Only checks client-supplied `file.mimetype` (no magic-byte signature inspection); `createListingSchema` accepts any `http/https` URL in `images[]`.
7. **Sentry Middleware Order (`server/src/index.ts`):** `Sentry.setupExpressErrorHandler(app)` is registered before `/api/v1` routes rather than after routes and before `errorHandler`.
8. **Bcrypt Salt Rounds Drift:** `auth.service.ts` uses 10 rounds instead of `SECURITY.md`'s 12 rounds for passwords.

### 2.4 Functional Bugs, Technical Debt & Regressions Found
1. **Fabricated / Inflated Metrics:**
   - `SocialProofCounter.tsx` renders hardcoded fallback numbers (`140`, `85`, `42`, `38500`) on API failure and clamps minimums (`Math.max(..., 1)`, `Math.max(estimatedSavings, 500)`).
   - `listing.service.ts` `getListingById` increments `contactCount` on page views (`includeContact === true`), and `contactSellerHandler` increments it again.
   - `listing.service.ts` `markStatus` adds full `listing.price` to `estimatedSavings` without dual-party confirmation.
   - `auth.controller.ts` never increments `PlatformStats.totalUsers`.
2. **Missing PWA Icon Assets:** `client/public/manifest.webmanifest`, `client/vite.config.ts`, and `MetaTags.tsx` reference `/icons/icon-192x192.png` and `/icons/icon-512x512.png`, which do not exist in `client/public/` (only `favicon.svg` and `icons.svg` exist).
3. **Unhandled ObjectId CastErrors & Validation Gaps:** `updateListing`, `softDeleteListing`, `markStatus`, `renewListing`, `fulfillDemand`, `softDeleteDemand`, and `admin.service.ts` omit `mongoose.Types.ObjectId.isValid(id)`. `admin.controller.ts` lacks Zod validation on report creation/resolution, and `toggleUserActive`/`toggleUserVerified` omit explicit `.select(...)` field exclusion.
4. **Layering & Testability Gaps:** `contactSellerHandler` queries Mongoose models directly in `listing.controller.ts`. `server/src/index.ts` calls `startServer()` unconditionally at module import time. `listingExpiry.cron.ts` lacks explicit timezone options and duplicate-reminder tracking (`expiryReminderSentAt`).
5. **Client Strictness, Crash Risk & Lint Warnings:**
   - `client/tsconfig.app.json` omits `"strict": true`.
   - `AuthContext.tsx` parses `localStorage` JSON without `try/catch`.
   - `HomePage.tsx`, `SocialProofCounter.tsx`, `EditListingPage.tsx`, and `AdminPage.tsx` fetch via `useEffect` + `useState` instead of TanStack Query.
   - `CreateListingForm.tsx` does not write the searched `isbn` back into form state when `IsbnLookupInput` succeeds.
   - Multiple `any` usages remain across client/server; 12 `oxlint` warnings exist; newly added `ErrorMessage`, `MetaTags`, `Pagination`, `utils/`, and feature `hooks/` are only partially wired into pages.
6. **Documentation Drift:** `TASKS.md` marked testing tasks `[x]` with zero tests present; `MEMORY.md` had conflicting V1 completion/next-step blocks; all specs predated V2 modules.

---

## 3. Phased File-Level Implementation Plan

### Phase 1 — Authentication, Profiles, Privacy & Core Stabilization
**Goal:** Harden auth, enforce `@jecrcu.edu.in`, close V1 security/data-integrity defects, add backward-compatible student profiles/privacy/account deletion, add real automated test harnesses + CI, and document deployment limitations.

- **Backend Files to Modify / Create:**
  - `server/package.json` — Remove `ts-node-dev`; add `vitest`, `supertest`, `@types/supertest`, `mongodb-memory-server` (devDependencies) and update `"test": "vitest run"`.
  - `server/vitest.config.ts` *(new)* — Node test environment configuration.
  - `server/src/config/env.ts`, `.env.example`, `server/.env.example`, `Documents/.env.example` — Default `ALLOWED_EMAIL_DOMAINS=jecrcu.edu.in`, add optional `CAMPUS_DOMAIN_MAP` (JSON/CSV mapping domain -> campus), document free-tier SMTP/cron limits.
  - `server/src/models/User.model.ts` — Add `passwordChangedAt?: Date`, `isDeleted: boolean`, `deletedAt?: Date`, optional backward-compatible profile fields (`school`, `course`, `semester`, `batch`, `specialization`, `skills[]`, `interests[]`, `bio`, `avatarUrl`, `mentorshipPreference`: `'none' | 'seeking' | 'offering' | 'both'`), privacy fields (`profileVisibility`: `'campus' | 'connections' | 'private'`, `showPhone: boolean`, `showEmail: boolean`), and `isMentorApproved: boolean`.
  - `server/src/services/auth.service.ts` — Exact domain validation (`validateEmailDomain`), domain-to-campus resolver (`resolveCampusFromEmail`), 12-round password hashing, 30-min reset token expiry, clean JWT payload `{ userId, role, campus }`.
  - `server/src/schemas/auth.schema.ts` — Add `updateProfileSchema`, `updatePrivacySchema`, `deleteAccountSchema`; remove arbitrary `campus` override on signup; validate `referredBy` as optional ObjectId.
  - `server/src/middleware/auth.middleware.ts` — Lookup user status/revocation (`isActive`, `isDeleted`, `passwordChangedAt` vs `iat`, current `role`, `campus`, `isEmailVerified`) on `requireAuth` and `optionalAuth`.
  - `server/src/controllers/auth.controller.ts` & `server/src/routes/v1/auth.routes.ts` — Increment `totalUsers` on verified activation (once per user); add `PATCH /api/v1/auth/profile`, `PATCH /api/v1/auth/privacy`, `DELETE /api/v1/auth/account` (soft-delete + PII anonymization with documented retention).
  - `server/src/services/email.service.ts` — Remove OTP from subject line; propagate delivery errors when `NODE_ENV === 'production'`; align reset text to 30 minutes.
  - `server/src/services/listing.service.ts` & `server/src/controllers/listing.controller.ts` — Enforce campus isolation on `getListingById` and `contactSeller`; stop incrementing `contactCount` inside `getListingById`; move `contactSeller` DB logic into `listing.service.ts`; add `ObjectId.isValid` guards; honor `expiring_soon` sort in `getListings`.
  - `server/src/services/demand.service.ts` & `server/src/controllers/demand.controller.ts` — Strip `phone` from public `GET /demands` unless caller is authenticated + verified + same campus + requester allows phone sharing; add `ObjectId.isValid` guards.
  - `server/src/services/admin.service.ts`, `server/src/controllers/admin.controller.ts`, `server/src/schemas/report.schema.ts` *(new)* — Add Zod validation for report creation/resolution, `ObjectId.isValid` guards, explicit `.select(...)` exclusions, remove `any`.
  - `server/src/cron/listingExpiry.cron.ts` & `server/src/models/Listing.model.ts` — Add `expiryReminderSentAt` field + `{ timezone: 'Asia/Kolkata' }` schedule option.
  - `server/src/index.ts` — Export `app` cleanly for Supertest without auto-listening when `NODE_ENV === 'test'`; move `Sentry.setupExpressErrorHandler(app)` after `v1Router` and before `errorHandler`.
- **Frontend Files to Modify / Create:**
  - `client/package.json`, `client/vitest.config.ts` *(new)*, `client/tsconfig.app.json` — Enable `"strict": true`; add Vitest + React Testing Library + jsdom.
  - `client/public/icons/icon-192x192.png` & `icon-512x512.png` *(new)* — Real PNG PWA icons matching `manifest.webmanifest` & `vite.config.ts`.
  - `client/src/components/common/SocialProofCounter.tsx` — Remove fabricated fallback numbers and `Math.max` floors; render real counts and honest error/empty fallback.
  - `client/src/features/auth/` (`authSchemas.ts`, `AuthContext.tsx`, `authApi.ts`, `SignupForm.tsx`, `LoginForm.tsx`, `ProfileSettingsForm.tsx` *(new)*) — Enforce `@jecrcu.edu.in` domain & copy, safe `localStorage` JSON parsing, profile/privacy/account deletion UI.
  - `client/src/pages/` (`HomePage.tsx`, `OtpVerifyPage.tsx`, `ForgotPasswordPage.tsx`, `DashboardPage.tsx`, `ListingDetailPage.tsx`, `DemandBoardPage.tsx`, `EditListingPage.tsx`, `AdminPage.tsx`) & `client/src/features/listings/components/CreateListingForm.tsx` — Migrate to TanStack Query hooks, sync `isbn` on lookup, reuse `MetaTags`/`Pagination`/`ErrorMessage`, eliminate `any` & resolve `oxlint` warnings.
- **Tests & CI Files:**
  - `server/tests/auth.test.ts` *(new)*, `server/tests/marketplace.security.test.ts` *(new)*, `client/tests/AuthAndStats.test.tsx` *(new)*, `.github/workflows/ci.yml` *(new)*.

### Phase 2 — UI/UX & Branding
- **Files:** `client/src/components/layout/{Navbar.tsx,Footer.tsx}`, `client/src/pages/HomePage.tsx`, `client/src/components/common/MetaTags.tsx`, `client/public/manifest.webmanifest`, `client/vite.config.ts`.
- **Changes:** Add tagline *"Beyond books. Beyond semesters."* while keeping `Inter`, `#4F46E5`, `#F8FAFC`; extend navigation & homepage cards with Marketplace, Demand Board, Mentorship, Resources, Campus Guide, and Campus Plus (clearly labelled *"Coming Soon"* until their phase lands); verify responsive accessibility at 375px / 768px / 1440px.

### Phase 3 — Marketplace V2 (Donations, Bookmarks, Matching & Rental Lifecycle)
- **Backend Files:** `Listing.model.ts` (add `'donate'` type & availability flags), `SavedListing.model.ts` *(new)*, `RentalTransaction.model.ts` *(new)*, `ExchangeConfirmation.model.ts` *(new)*, `server/src/schemas/{rental.schema.ts,listing.schema.ts}`, `server/src/services/{rental.service.ts,savedListing.service.ts,exchange.service.ts}`, `server/src/controllers/rental.controller.ts`, `server/src/routes/v1/{rental.routes.ts,listing.routes.ts}`.
- **Key Controls:** Atomic conditional update (`findOneAndUpdate` / transaction lock) so concurrent acceptance cannot double-book overlapping dates; dual-party confirmation required before incrementing `totalExchanges` / verified savings; deposits/payments excluded in initial release.
- **Frontend Files:** `client/src/features/rentals/` *(new)*, `SavedListingButton.tsx`, donation support in `ListingCard.tsx` / `CreateListingForm.tsx` / `FilterPanel.tsx`, Demand Board deterministic matching suggestions, `RentalsPage` / Dashboard rentals tab.

### Phase 4 — Senior-Junior Mentorship Hub
- **Backend Files:** `MentorProfile.model.ts`, `MentorAvailability.model.ts`, `MentorshipSession.model.ts`, `MentorReview.model.ts`, `mentorship.schema.ts`, `mentorship.service.ts`, `mentorship.controller.ts`, `mentorship.routes.ts` (`/mentors/*`, `/sessions/*`).
- **Key Controls:** Admin approval & profile moderation; actor-specific transitions (`requested → accepted → completed` + `declined/cancelled/no-show/disputed`); atomic slot booking lock; reviews allowed only after `completed`; pilot free with consenting mentors.
- **Frontend Files:** `client/src/features/mentorship/` *(new)*, `MentorsPage.tsx`, `MentorDetailPage.tsx`, `MentorApplyPage.tsx`, `MentorDashboard` tab.

### Phase 5 — Academic Resource Library
- **Backend Files:** `AcademicResource.model.ts`, `ResourceBookmark.model.ts`, `ResourceAccess.model.ts`, `ResourceReport.model.ts`, `resource.schema.ts`, `resource.service.ts`, `resource.controller.ts`, `resource.routes.ts` (`/resources/*`), magic-byte file signature validation in `upload.middleware.ts` + private/expiring download delivery in `integrations/storage/`.
- **Key Controls:** No pirated scans or confidential exams; admin moderation; server-side entitlement gating for curated/premium downloads; copyright report + takedown workflow.
- **Frontend Files:** `client/src/features/resources/` *(new)*, `ResourcesPage.tsx`, `ResourceDetailPage.tsx`, `SubmitResourceModal.tsx`.

### Phase 6 — Campus Guide
- **Backend Files:** `CampusGuideArticle.model.ts`, `GuideBookmark.model.ts`, `GuideFeedback.model.ts`, `campusGuide.schema.ts`, `campusGuide.service.ts`, `campusGuide.controller.ts`, `campusGuide.routes.ts` (`/campus-guide/*`).
- **Key Controls:** Campus-scoped articles, categories, search, admin approval, helpfulness feedback, corrections, and explicit badge distinguishing **Student Advice** from **Official University Policy**.
- **Frontend Files:** `client/src/features/campus-guide/` *(new)*, `CampusGuidePage.tsx`.

### Phase 7 — Campus Plus Membership Pilot (No Real Payments in Pilot)
- **Backend Files:** `MembershipPlan.model.ts`, `UserMembership.model.ts`, `SessionCreditLedger.model.ts`, `subscription.service.ts`, `subscription.controller.ts`, `subscription.routes.ts` (`/subscriptions/*`), `entitlement.middleware.ts`.
- **Key Controls:** Free features remain free; server-side expiry & atomic credit deduction; admin-granted time-limited pilot access with audit trail; client manipulation cannot grant entitlements; payment gateways deferred until pilot validation.
- **Frontend Files:** `client/src/features/subscriptions/` *(new)*, `CampusPlusPage.tsx` (plan comparison + usage/credit dashboard).

### Phase 8 — Selective AI (Optional with Non-AI Deterministic Fallbacks)
- **Backend Files:** `server/src/integrations/ai/` *(provider-independent interface, rate limits, response caching, PII stripping)*, `ai.routes.ts` / helper hooks in listings, search, and mentorship.
- **Key Controls:** Deterministic ISBN / normalized title / courseCode matching works with zero AI dependency; user confirmation required for any generated metadata; no automated moderation, trust, dispute, or payment decisions.

### Phase 9 — Unified Dashboard & Notifications
- **Backend Files:** `Notification.model.ts`, `notification.service.ts`, `notification.controller.ts`, `notification.routes.ts` (`/notifications/*`).
- **Frontend Files:** `client/src/features/notifications/` *(new)*, consolidated `DashboardPage.tsx` (Listings, Demands, Saved Listings, Rentals, Sessions, Saved Resources, Campus Plus Membership/Credits, Notifications, Profile & Privacy Settings).

### Phase 10 — Admin & Moderation Expansion
- **Backend & Frontend Files:** `AdminAuditLog.model.ts`, extend `admin.service.ts`, `admin.controller.ts`, `admin.routes.ts`, and `client/src/features/admin/` + `AdminPage.tsx` incrementally as Phases 3–7 ship (rental disputes, mentor approvals, session reports, resource copyright takedowns, Campus Guide approvals, audited pilot membership grants, campus-scoped analytics).

### Phase 11 — Security, QA & Release Gates
- **Files:** `server/tests/`, `client/tests/`, `client/e2e/` (Playwright critical student flows), `.github/workflows/ci.yml`, `Documents/TEST_PLAN.md`, deployment & rollback runbook.
- **Gate:** Full production builds, automated integration/E2E suite, responsive & keyboard accessibility checks, zero unresolved critical security issues, verified email/storage/cron/health checks before pilot.

---

## 4. Risks, Zero-Cost Constraints & Mitigations

| Risk / Constraint | Impact | Mitigation |
|---|---|---|
| **Email deliverability on Gmail SMTP** | Free Gmail SMTP (~500/day) lacks custom domain SPF/DKIM and may rate-limit or spam-folder OTPs. | Encapsulate transport in `integrations/email/` so moving to Resend/Brevo free tier (300/day) is a single-module swap; surface SMTP errors in production. |
| **Render free tier cold starts & sleeping cron** | Server sleeps after 15 min idle, risking missed `node-cron` runs at 6 AM IST. | Keep `/api/health` light for external 5-min pingers (e.g., UptimeRobot) or add an authenticated/secret-protected cron webhook endpoint for free external cron triggers. |
| **Atlas M0 (512 MB) & Cloudinary (25 GB) limits** | Free quotas constrain raw data and PDF/image volume. | Enforce strict file size/count limits, magic-byte validation, Cloudinary auto-compression, and private/signed or proxied delivery for gated resources. |
| **React 19 / Express 5 / Zod 4 compatibility** | Express 5 breaks legacy middleware mutating `req.query`; `ts-node-dev` fails under TS 7. | Keep `tsx watch` for server dev, keep in-place `mongoSanitize.sanitize()` wrapper, and verify all new packages against installed versions. |
| **Unvalidated pricing & mentor supply** | Flat-rate unlimited mentoring creates negative unit economics. | Pilot free with consenting mentors first, cap credits atomically in `SessionCreditLedger`, and defer real payment gateways until willingness-to-pay is validated. |

---

## 5. Phase 1 Acceptance Gate

Phase 1 will be considered complete only when:
1. `@jecrcu.edu.in` exact domain validation works across signup, OTP verification, login, and password reset (OTP omitted from email subject; 30-min reset expiry enforced).
2. Suspended (`isActive: false`), soft-deleted, and post-password-reset JWTs are rejected (`401`/`403`) server-side on all protected endpoints.
3. Campus isolation and ownership checks hold across listings, search, and Demand Board (`GET /demands` never leaks phone numbers to guests; `?campus=` cannot bypass `req.user.campus`; `GET /listings/:id` enforces campus scope).
4. Optional student profile fields, privacy settings, and soft-delete/retention account deletion work end-to-end (frontend + backend + DB) while keeping student/admin roles separate from mentor capability.
5. `SocialProofCounter` reflects real database counts with zero hardcoded fallback/floor numbers; `totalUsers` increments on verified signup; `contactCount` increments only on explicit contact intent.
6. `server`: `npm run build` and `npm test` (real Vitest + Supertest auth/security tests) pass; `client`: `npm run build` (with `"strict": true`), `npm run lint`, and `npm test` (Vitest component tests) pass.
7. Hosting, email transport, cron reliability, monitoring, backup, and environment constraints are documented in `Documents/`.

