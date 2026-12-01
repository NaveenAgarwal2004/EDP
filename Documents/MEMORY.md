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

---

## Unresolved Production / Free-Tier Limitations (Documented Before Phase 2)
1. **Email Transport:** Gmail SMTP (~500/day, lacks custom domain SPF/DKIM) can throttle or land in spam at scale; upgrade to Resend/Brevo free tier before campus-wide launch.
2. **Sleeping Cron on Free Hosting:** Render free tier sleeps after inactivity and may miss 6 AM IST `node-cron` runs unless kept awake by UptimeRobot `/api/health` pings or triggered externally.
3. **Database & Storage Quotas:** Atlas M0 (512 MB, snapshot limits) and Cloudinary free tier (25 GB) require periodic capacity monitoring and backup export checks before migrations.
4. **Git Commits in Sandbox:** `.git/index.lock` cannot be created inside this tool sandbox; commit changes locally on `feature/campus-v2`.

---

## Next Step
→ Review Phase 2 milestone verification, commit `feature/campus-v2` locally, and approve **Phase 3 — Marketplace V2 & Rentals** (`V2-301`–`V2-303`).
