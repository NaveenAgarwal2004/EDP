# Project Memory
## CampusBookExchange V2
**Current Branch:** `feature/campus-v2` (from `main` @ `7d469cc`)  
**Last Updated:** 2026-12-01

---

## Current Status

### Phase 0 — Baseline & Documentation Reconciliation (Complete — Pending Local Git Commit)
- Reconciled `README.md` and all `Documents/*.md` specifications; created `Documents/IMPLEMENTATION_PLAN_V2.md`.

### Phase 1 — Authentication, Profiles, Privacy & Core Stabilization (Complete & Verified)
- **Domain & Auth Hardening:** Configured exact `@jecrcu.edu.in` domain validation + `CAMPUS_DOMAIN_MAP`, removed `req.body.campus` spoof on signup, upgraded password hashing to 12 bcrypt rounds, set password reset expiry to 30 min, removed OTP from email subjects, and added DB-backed `isActive`, `isDeleted`, `tokenVersion`, and `passwordChangedAt` verification in `auth.middleware.ts`.
- **Profiles, Privacy & Deletion:** Added backward-compatible optional academic profile fields (`school`, `course`, `semester`, `batch`, `specialization`, `skills`, `interests`, `bio`, `avatarUrl`, `mentorshipPreference`, `isMentorApproved`), privacy settings (`profileVisibility`, `showPhone`, `showEmail`), and `DELETE /api/v1/auth/account` (soft delete + PII anonymization + active listing/demand cleanup) with UI in `DashboardPage` → *Profile & Privacy* (`ProfileSettingsForm`).
- **Security & Data Integrity:** Fixed `GET /demands` unauthenticated phone leak, enforced server-side campus isolation across listings/demands/search/detail, stopped `contactCount` inflation on listing views, moved `contactSeller` DB logic into `listing.service.ts`, added `ObjectId.isValid` guards, added magic-byte image validation & trusted image URL allowlisting, fixed Sentry middleware order, and added `expiryReminderSentAt` + `Asia/Kolkata` timezone to `listingExpiry.cron.ts`.
- **Frontend Stabilization:** Enabled `"strict": true` in `client/tsconfig.app.json`, removed fabricated fallback/floor numbers from `SocialProofCounter`, incremented `totalUsers` on verified activation, generated `192x192` and `512x512` PNG PWA icons, refactored `HomePage`/`EditListingPage`/`AdminPage` to TanStack Query, synced `isbn` in `CreateListingForm`, and fixed all `oxlint` warnings.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit && npm run build && npm test` → **0 errors**, **8/8 tests passed** (`tests/auth.test.ts`, `tests/marketplace.security.test.ts` with `mongodb-memory-server`).
  - `client`: `npx tsc --noEmit && npm run lint && npm test && npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint`), **3/3 tests passed** (`tests/AuthAndStats.test.tsx`), production + PWA build succeeded.
  - Added `.github/workflows/ci.yml`.

### Phase 2 — UI/UX & Branding (Complete & Verified)
- **Brand & Metadata Continuity:** Updated `client/index.html`, `client/public/manifest.webmanifest`, `client/vite.config.ts`, `MetaTags.tsx`, `HomePage.tsx`, and `Footer.tsx` with the V2 tagline *"Beyond books. Beyond semesters."* while preserving `#4F46E5`, `#F8FAFC`, and `Inter`.
- **Ecosystem Navigation & Honest Coming-Soon States:** Added shared module config (`client/src/utils/ecosystemModules.ts`) and `ModuleComingSoonPage.tsx` mounted on `/mentors`, `/resources`, `/campus-guide`, and `/campus-plus`. Updated `Navbar.tsx` (responsive across `<768px` mobile drawer with `44px` touch targets, `768px–1279px` compact + `V2 Modules` dropdown, and `1280px+` inline links), `Footer.tsx`, and `HomePage.tsx` so all 6 modules are visible with clear *Live Now* vs *Coming Soon* states and zero mock interactive widgets.
- **Loading / Error / Empty & Accessibility Polish:** Added keyboard "Skip to main content" link in `PageWrapper.tsx`, `focus-visible` and `prefers-reduced-motion` rules in `client/src/index.css`, `ErrorMessage` retry states + `MetaTags` on `ListingsPage.tsx` and `ListingDetailPage.tsx`, `ErrorMessage` retry + mutation error banner on `DemandBoardPage.tsx`, `role="tablist"`/`role="tab"`/`aria-selected` on `DashboardPage.tsx`, and `MetaTags` on `NotFoundPage.tsx`.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit && npm run build && npm test` → **0 errors**, **2 files / 8 tests passed** (`tests/auth.test.ts`, `tests/marketplace.security.test.ts`).
  - `client`: `npx tsc --noEmit && npm run lint && npm test && npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 119 files), **2 files / 7 tests passed** (`tests/AuthAndStats.test.tsx`, `tests/Phase2BrandingAndNav.test.tsx`), `vite build` (`1.83s`, PWA `dist/sw.js`).

### Phase 3 — Marketplace V2 & Rentals (Complete & Verified)
- **Donations, Bookmarks, Reference MRP & Matching (`V2-301`):**
  - Extended `Listing.model.ts` + Zod schemas with `'donate'` (enforced `price: 0`), optional `referenceMrp` + `referenceSource`, `rentalRatePeriod`, `availabilityStatus`, and `bookedRanges` for concurrency locks.
  - Added `SavedListing.model.ts`, `savedListing.service.ts`, and `POST /api/v1/listings/:id/save` + `GET /api/v1/listings/saved` endpoints; wired `SavedListingButton` & Dashboard **Saved Books** tab.
  - Added deterministic campus-scoped `matching.service.ts` powering `GET /api/v1/demands/:id/matches` (Demand Board card match finder) and `GET /api/v1/listings/:id/recommendations`.
- **Rental Lifecycle & Atomic Concurrency Control (`V2-302`):**
  - Added `RentalTransaction.model.ts`, `rental.schema.ts`, `rental.service.ts`, `rental.controller.ts`, and `/api/v1/rentals/*` routes covering `requested → accepted → terms_agreed → handover_confirmed → active → returned → completed` plus `rejected`, `cancelled`, `overdue`, and `disputed`.
  - Enforced atomic conditional booking (`Listing.findOneAndUpdate` `$not: { $elemMatch }` + `$push`) preventing concurrent double-booking of overlapping dates, strict owner/borrower privacy, cron due/overdue reminders (`listingExpiry.cron.ts`), and admin dispute resolution (`GET /api/v1/admin/rentals`, `PATCH /api/v1/admin/rentals/:id/resolve` + Admin Console tab).
- **Dual-Confirmed Exchanges & Honest Impact Counters (`V2-303`):**
  - Added `ExchangeConfirmation.model.ts` & `exchange.service.ts`; removed unilateral `totalExchanges`/`estimatedSavings` inflation from `listing.service.ts` `markStatus('sold')`. Platform stats now increment atomically (`statsRecorded` guard) only on dual-confirmed exchanges or completed rental returns.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit && npm run build && npm test` → **0 errors**, **3 files / 11 tests passed** (`tests/auth.test.ts`: 5, `tests/marketplace.security.test.ts`: 3, `tests/marketplaceV2.rentals.test.ts`: 3 including concurrent overlap `Promise.all([accept, accept])` -> `[200, 409]`).
  - `client`: `npx tsc --noEmit && npm run lint && npm test && npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 129 files), **3 files / 10 tests passed** (`tests/AuthAndStats.test.tsx`, `tests/Phase2BrandingAndNav.test.tsx`, `tests/Phase3MarketplaceV2.test.tsx`), `vite build` (`2.22s`, PWA `dist/sw.js`).

### Phase 4 — Senior-Junior Mentorship Hub (Complete & Verified)
- **Models, Routes & Moderation (`V2-401`):**
  - Added `MentorProfile.model.ts`, `MentorAvailability.model.ts`, `MentorshipSession.model.ts`, `MentorReview.model.ts`, `mentorship.schema.ts`, `mentorship.service.ts`, `mentorship.controller.ts`, `mentor.routes.ts` (`/api/v1/mentors/*`), and `session.routes.ts` (`/api/v1/sessions/*`), plus admin endpoints (`GET /api/v1/admin/mentors`, `PATCH /api/v1/admin/mentors/:id/review`, `GET /api/v1/admin/sessions`, `PATCH /api/v1/admin/sessions/:id/resolve`) syncing `User.isMentorApproved`.
- **Concurrency, Privacy & Free Pilot Controls (`V2-402`):**
  - Pending mentors stay hidden until admin approval; discovery is campus-scoped and excludes paused mentors.
  - Slot booking uses atomic conditional locking (`MentorAvailability.findOneAndUpdate({ _id, isActive: true, isBooked: false })`) preventing concurrent double-booking; private phone/email are hidden until `accepted` (respecting privacy flags); reviews allowed only from the mentee on `completed` sessions (1 per session); pilot stays free (`sessionFee: 0`).
  - Graduated `mentorship` to active in `ecosystemModules.ts`; added `features/mentorship/`, `MentorsPage.tsx`, `MentorApplyPage.tsx`, `MentorDetailPage.tsx`, Dashboard **Mentorship** tab, and Admin **Mentors & Sessions** tab; raised client `vitest.config.ts` `testTimeout` to `15000ms` for heavier React page renders under CI/parallel runs.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit && npm run build && npm test` → **0 errors**, **4 files / 12 tests passed** (`tests/mentorship.test.ts` concurrent slot race `[201, 409]`, approval/privacy/review lifecycle + existing suites).
  - `client`: `npx tsc --noEmit && npm run lint && npm test && npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 141 files), **4 files / 12 tests passed** (`tests/Phase4Mentorship.test.tsx` + existing suites), `vite build` (`1.43s`, PWA `dist/sw.js`).

### Phase 5 — Academic Resource Library (Complete & Verified)
- **Models, Protected Storage & Magic-Byte PDF Validation (`V2-501`, `V2-502`):**
  - Added `AcademicResource.model.ts` (hiding `storagePublicId`, `storageUrl`, `externalUrl` with `select: false`), `ResourceBookmark.model.ts`, `ResourceAccess.model.ts`, `ResourceReport.model.ts`, `resource.schema.ts`, `resourceStorage.service.ts` (Cloudinary authenticated raw storage + 120s HMAC-SHA256 expiring download URLs), `resource.service.ts`, `resource.controller.ts`, and `resource.routes.ts` (`/api/v1/resources/*`).
  - Extended `upload.middleware.ts` (`uploadResourcePdfMiddleware`) & `POST /api/v1/upload/resource` with `%PDF-` magic-byte validation (`hasValidPdfSignature`) + 10 MB limit.
  - Enforced server-side Campus Plus entitlement checks (`403` + `ResourceAccess` denial log for non-entitled `plus` requests), cross-campus isolation (`403`), attribution + copyright pledge, copyright reporting (`POST /api/v1/resources/:id/report`), and instant admin takedowns (`GET /api/v1/admin/resources`, `PATCH /api/v1/admin/resources/:id/review`, `GET /api/v1/admin/resource-reports`, `PATCH /api/v1/admin/resource-reports/:id/resolve`).
  - Also fixed `stats.service.ts` (`increment` / `incrementSavings`) to return awaitable `Promise<void>` so confirmed exchange savings persist reliably without race conditions.
- **Frontend UI (`V2-502`):**
  - Graduated `resources` to active in `ecosystemModules.ts`; added `resource.types.ts`, `features/resources/` (`resourceApi.ts`, `useResources.ts`, `ResourceCard.tsx`, `SubmitResourceModal.tsx`), `ResourcesPage.tsx`, `ResourceDetailPage.tsx`, Dashboard **Saved Books & Resources** + **My Resource Submissions**, and Admin **Resources & Copyright** moderation tab.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit && npm run build && npm test` → **0 errors**, **5 files / 14 tests passed** (`tests/resources.security.test.ts` PDF magic bytes, raw URL hiding, Plus gating, tampered/signed download, copyright takedown + existing suites).
  - `client`: `npx tsc --noEmit && npm run lint && npm test && npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 150 files), **5 files / 14 tests passed** (`tests/Phase5Resources.test.tsx` + updated `Phase2BrandingAndNav.test.tsx` + existing suites), `vite build` (`7.14s`, PWA `dist/sw.js`).

### Phase 6 — Campus Guide (Complete & Verified)
- **Models, Routes & Policy Distinction (`V2-601`):**
  - Added `CampusGuideArticle.model.ts`, `GuideBookmark.model.ts`, `GuideFeedback.model.ts`, `campusGuide.schema.ts`, `campusGuide.service.ts`, `campusGuide.controller.ts`, and `campusGuide.routes.ts` mounted at `/api/v1/campus-guide`.
  - Restricted `'official_policy'` creation exclusively to `admin` users (`403` for non-admin students attempting to spoof official policy status, plus mandatory HTTPS citation URL), placed student submissions in `'pending'` moderation review, enforced campus isolation, deduplicated helpfulness votes cleanly via partial unique index, and added factual correction submission + admin resolution (`GET /api/v1/admin/campus-guide`, `PATCH /api/v1/admin/campus-guide/:id/review`, `GET /api/v1/admin/campus-guide/corrections`, `PATCH /api/v1/admin/campus-guide/corrections/:feedbackId/resolve`).
- **Frontend UI (`V2-601`):**
  - Graduated `campus-guide` to active in `ecosystemModules.ts` and mounted `/campus-guide` and `/campus-guide/:id` in `Router.tsx`.
  - Added `campusGuide.types.ts`, `features/campus-guide/` (`campusGuideApi.ts`, `useCampusGuide.ts`, `GuidanceTypeBadge.tsx`, `GuideCard.tsx`, `SubmitGuideModal.tsx`), `CampusGuidePage.tsx`, `CampusGuideDetailPage.tsx`, Dashboard **Saved Campus Guides**, and Admin **Campus Guide** moderation tab.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit && npm run build && npm test` → **0 errors**, **6 files / 15 tests passed** (`tests/campusGuide.test.ts` official-policy `403` protection, approval, isolation, deduplicated votes, correction resolution + existing suites).
  - `client`: `npx tsc --noEmit && npm run lint && npm test && npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 160 files), **6 files / 16 tests passed** (`tests/Phase6CampusGuide.test.tsx` + updated `Phase2BrandingAndNav.test.tsx` + existing suites), `vite build` (`3.46s`, PWA `dist/sw.js`).

### Phase 7 — Campus Plus Membership Pilot (`V2-701`–`V2-702`)
- **Completed:**
  - Server models & validation: `MembershipPlan.model.ts`, `UserMembership.model.ts`, `SessionCreditLedger.model.ts`, `AdminAuditLog.model.ts`, `subscription.schema.ts`, and `entitlement.middleware.ts` (`requirePlusEntitlement`).
  - Services & routes: `subscription.service.ts`, `subscription.controller.ts`, `subscription.routes.ts`, and `/api/v1/admin/subscriptions*` routes with automatic expiry checks (`expireStaleMembershipsForUser`), atomic session credit consumption & refund (`creditsRemaining: { $gte: 1 }`), Plus resource gating (`resource.service.ts`), and `AdminAuditLog` grant/revoke trail.
  - Client UI: activated `campus-plus` in `ecosystemModules.ts`, added `subscription.types.ts`, `features/subscriptions/*`, `CampusPlusPage.tsx` (plan comparison + illustrative pricing + credit ledger + zero-payment pilot banner), Dashboard status banner, and Admin `Campus Plus Pilot` grant/revoke/audit tab.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit; npm run build; npm test` → **0 errors**, **7 files / 16 tests passed** (`tests/subscriptions.test.ts` verifying plan gating, Plus resource `403`->`200`, concurrent atomic 1-credit deduction `[201, 403]`, refund on session decline, expiry enforcement, and admin revoke + existing suites).
  - `client`: `npx tsc --noEmit; npm run lint; npm test; npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 166 files), **7 files / 18 tests passed** (`tests/Phase7Subscriptions.test.tsx` + updated `Phase2BrandingAndNav.test.tsx` + existing suites), `vite build` (`11.07s`, PWA `dist/sw.js`).

### Phase 8 — Selective AI (`V2-801`)
- **Completed:**
  - Server integrations: `server/src/integrations/ai/` (`ai.types.ts`, `piiStripper.ts`, `aiCache.ts`, `deterministicFallback.ts`, `gemini.adapter.ts`, `index.ts`), optional `AI_ENABLED`/`GEMINI_API_KEY`/`GEMINI_MODEL` in `env.ts` & `.env.example`, and `aiLimiter` in `rateLimiter.ts`.
  - Services & endpoints: `ai.schema.ts`, `ai.service.ts`, `ai.controller.ts`, `ai.routes.ts` exposing `/api/v1/ai/listing-assist`, `/api/v1/ai/search-assist`, and `/api/v1/ai/mentor-assist` (zero moderation, trust, dispute, or payment automation; seamless offline/fallback execution).
  - Client UI: `client/src/types/ai.types.ts`, `client/src/features/ai/` (`aiApi.ts`, `useAiAssist.ts`, `AiListingAssistPanel.tsx`, `AiSearchAssistBar.tsx`) wired into `CreateListingForm.tsx` and `ListingsPage.tsx` with explicit `Apply Draft` confirmation gate.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit; npm run build; npm test` → **0 errors**, **8 files / 18 tests passed** (`tests/ai.test.ts` verifying PII scrubbing prior to adapter forwarding, offline deterministic fallbacks, TTL caching, auth/validation + existing suites).
  - `client`: `npx tsc --noEmit; npm run lint; npm test; npm run build` → **0 TS errors**, **0 warnings / 0 errors** (`oxlint` on 173 files), **8 files / 19 tests passed** (`tests/Phase8AiAssist.test.tsx` confirming form inputs stay empty until explicit `Apply Draft` confirmation + existing suites), `vite build` (`8.83s`, PWA `dist/sw.js`).

### Phase 9 — Unified Dashboard & Notifications (`V2-901`)
- **Completed:**
  - Server model & APIs: `Notification.model.ts`, `notification.service.ts` (`createNotification`, `safeNotify`, `getMyNotifications`, `markNotificationRead`, `markAllNotificationsRead`), `notification.controller.ts`, `notification.routes.ts` mounted at `/api/v1/notifications`.
  - Real workflow notification triggers wired cleanly into `rental.service.ts`, `exchange.service.ts`, `mentorship.service.ts`, and `subscription.service.ts`.
  - Client UI: `notification.types.ts`, `features/notifications/` (`notificationApi.ts`, `useNotifications.ts`, `NotificationsPanel.tsx`), Navbar live unread Bell indicator linking to `/dashboard?tab=notifications`, and `DashboardPage.tsx` `?tab=` deep-link synchronization across all consolidated modules (`listings`, `demands`, `saved`, `rentals`, `mentorship`, `notifications`, `stats`, `profile`).
  - Test runner tuning: capped `server/vitest.config.ts` to `maxWorkers: 2` so concurrent `MongoMemoryServer` startup never starves CPU as suite count grows.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit; npm run build; npm test` → **0 errors**, **9 files / 19 tests passed** (`tests/notifications.test.ts` verifying workflow notifications, unread counts, cross-user `403`, single read, and mark-all-read + existing suites).
  - `client`: `npx tsc --noEmit`, `oxlint` (**0 warnings / 0 errors** on 179 files), `npm test` (**9 files / 20 tests passed**, including `tests/Phase9NotificationsDashboard.test.tsx`), and `tsc -b && vite build` (`7.30s`, PWA `dist/sw.js`).

### Phase 10 — Admin & Moderation Expansion (`V2-1001`)
- **Completed:**
  - Server services & endpoints: `audit.service.ts` (`recordAdminAudit`, `getAuditLogsAdmin`, `getAdminAnalytics`) + `/api/v1/admin/analytics` and `/api/v1/admin/audit-logs` in `admin.controller.ts` & `admin.routes.ts`.
  - Unified `AdminAuditLog` instrumentation wired across user toggle/verify, listing deletion, listing report resolution (`admin.service.ts`), rental dispute resolution (`rental.service.ts`), mentor profile moderation (`mentorship.service.ts`), resource moderation & copyright takedowns (`resource.service.ts`), Campus Guide moderation & corrections (`campusGuide.service.ts`), and Campus Plus pilot grants/revocations (`subscription.service.ts`).
  - Client Admin console: extended `admin.types.ts`, `adminApi.ts`, `useAdminData.ts`, and added the `Analytics & Audit` tab in `AdminPage.tsx` displaying live campus-scoped KPIs and unified `AdminAuditLog` timeline.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit; npm run build; npm test` → **0 errors**, **10 files / 20 tests passed** (`tests/adminGovernance.test.ts` verifying RBAC `403` protection, unified `AdminAuditLog` recording, and campus-scoped analytics + all prior suites).
  - `client`: `npx tsc --noEmit`, `oxlint` (**0 warnings / 0 errors** on 180 files), `npm test` (**10 files / 21 tests passed**, including `tests/Phase10AdminAnalytics.test.tsx`), `tsc -b && vite build` (`1.60s`, PWA `dist/sw.js`).

### Phase 11 — Security, QA & Release Gates (`V2-1101`)
- **Completed:**
  - Server hardening & health: enhanced `GET /api/health` in `server/src/index.ts` with `uptimeSeconds` and `dbConnected`; verified Helmet security headers, strict CORS origin matching, Express 5 in-place NoSQL sanitization (`$gt`/`$ne`), production error stack hiding, and `runListingExpiryJob()` cron execution in `server/tests/securityReleaseGate.test.ts`.
  - Frontend performance & accessibility: applied `React.lazy` + `Suspense` route code-splitting in `client/src/app/Router.tsx` (eliminating bundle size warnings and reducing main JS chunk to `477.88 kB` / `134.78 kB` gzip) and verified skip-to-content / ARIA landmarks / 44px touch targets / 404 recovery in `client/tests/Phase11QaAccessibility.test.tsx`.
  - Documentation & CI: added `Documents/RELEASE_RUNBOOK.md` (pre-release gates, secrets checklist, free-tier health monitoring, rollback runbook) and updated `README.md` & `Documents/TEST_PLAN.md`.
- **Verification Evidence (2026-12-01):**
  - `server`: `npx tsc --noEmit; npm run build; npm test` → **0 errors**, **11 test files passed (11), 23 tests passed (23)**.
  - `client`: `npx tsc --noEmit`, `oxlint` (**0 warnings / 0 errors** across 181 files), `vitest run` (**11 test files passed (11), 23 tests passed (23)**, `maxWorkers: 2`), `tsc -b && vite build` (`15.04s`, 0 chunk warnings, PWA `27` precache entries + `dist/sw.js`).
  - Live Local Full-Stack HTTP Smoke Check (`server/dist/index.js` on port `5055` w/ `MongoMemoryServer` + `vite preview` on port `4173`): `/api/health` (`200`, `dbConnected: true`), `/api/v1/stats` (`200`), `/api/v1/subscriptions/plans` (`200`), `/api/v1/listings` (`200`), `/api/v1/mentors` (`200`), `/api/v1/resources` (`200`), `/api/v1/campus-guide` (`200`), `POST /api/v1/ai/search-assist` (`200`), `/` (`200`), `/manifest.webmanifest` (`200`), `/icons/icon-192x192.png` (`200`), `/sw.js` (`200`).
  - Explicitly deferred: downloading Playwright Chromium binaries (offline sandbox) and merging/deploying to `main`/Render/Vercel (requires explicit user deployment approval).

---

## Unresolved Production / Free-Tier Limitations (Documented Before Phase 2)
1. **Email Transport:** Gmail SMTP (~500/day, lacks custom domain SPF/DKIM) can throttle or land in spam at scale; upgrade to Resend/Brevo free tier before campus-wide launch.
2. **Sleeping Cron on Free Hosting:** Render free tier sleeps after inactivity and may miss 6 AM IST `node-cron` runs unless kept awake by UptimeRobot `/api/health` pings or triggered externally.
3. **Database & Storage Quotas:** Atlas M0 (512 MB, snapshot limits) and Cloudinary free tier (25 GB) require periodic capacity monitoring and backup export checks before migrations.
4. **Git Commits in Sandbox:** `.git/index.lock` cannot be created inside this tool sandbox; commit changes locally on `feature/campus-v2`.

---

## Next Step
→ Commit Phase 11 locally on `feature/campus-v2`, review `Documents/RELEASE_RUNBOOK.md`, and run external Render/Vercel deployment + Playwright E2E in CI/production when ready.
