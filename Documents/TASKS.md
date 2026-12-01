# Tasks
## CampusBookExchange V2

> **Protocol:** Inspect → Define acceptance criteria → Implement (FE + BE + DB + Validation + Authz + Moderation) → Test & Build → Update `TASKS.md` & `MEMORY.md` → Commit verified milestone.  
> **Honesty Rule:** Never tick a task unless it is both implemented **and** verified with real tests/builds.

---

## Phase 0 — Establish Baseline & Audit
- [x] **V2-001** — Inspect entire frontend/backend source, dependencies, schemas, indexes, routes, middleware, configs, technical debt, and security gaps
- [x] **V2-002** — Run clean installs (`npm ci`), builds (`npm run build`, `tsc --noEmit`), client lint (`oxlint`), and existing tests (`npm test` failed on missing `jest`); check git-tracked secrets
- [x] **V2-003** — Create `feature/campus-v2` from `main` (preserve `main` untouched)
- [x] **V2-004** — Reconcile `README.md` and all `Documents/*.md` specs with actual package versions and audit findings; create `Documents/IMPLEMENTATION_PLAN_V2.md`

---

## V1 Baseline Inventory & Phase 1 Remediation
- [x] **V1-CODE** — Core V1 modules implemented and compiling (`server/` and `client/` builds pass)
- [x] **V1-TESTS** — Automated integration/component tests added with Vitest + Supertest + `mongodb-memory-server` + RTL *(verified in Phase 1)*
- [x] **V1-SEC-AUDIT** — Remediation of Phase 0 security & integrity findings (`GET /demands` phone leak, campus override, unrevoked JWTs, OTP in subject, fabricated stats fallback, etc.) *(verified in Phase 1)*

---

## Phase 1 — Authentication, Profiles, Privacy & Core Stabilization
- [x] **V2-101** — Configure exact student email domain `@jecrcu.edu.in` + `CAMPUS_DOMAIN_MAP`, remove `req.body.campus` spoof on signup, update client validation & copy
- [x] **V2-102** — Harden auth security: 12-round bcrypt, 30-min reset token expiry, remove OTP from email subject, propagate production SMTP errors, add DB user status & `tokenVersion`/`passwordChangedAt` check in `auth.middleware.ts`
- [x] **V2-103** — Enforce server-side campus isolation on listings/demands/search/detail, strip `phone` from public `GET /demands`, fix `contactCount` view inflation, move `contactSeller` DB logic to service, add `ObjectId.isValid` & report Zod validation, add magic-byte image upload validation
- [x] **V2-104** — Add backward-compatible student profile fields (`school`, `course`, `semester`, `batch`, `specialization`, `skills`, `interests`, `bio`, `avatarUrl`, `mentorshipPreference`), privacy controls (`profileVisibility`, `showPhone`, `showEmail`), and `DELETE /auth/account` with documented retention (FE + BE + DB)
- [x] **V2-105** — Fix frontend technical debt: enable `"strict": true` in `client/tsconfig.app.json`, safe `localStorage` parse, remove `SocialProofCounter` hardcoded fallback/floors, increment `totalUsers` on verified activation, sync `isbn` in `CreateListingForm`, generate PNG PWA icons, refactor `HomePage`/`EditListingPage`/`AdminPage` to TanStack Query, fix `oxlint` warnings (0 errors, 0 warnings)
- [x] **V2-106** — Add Vitest + Supertest + `mongodb-memory-server` (`server`, 8/8 passing) and Vitest + RTL (`client`, 3/3 passing), export `app` separately from `startServer()`, fix Sentry middleware order, fix cron timezone & `expiryReminderSentAt`, add `.github/workflows/ci.yml`
- [x] **V2-107** — Document free-tier hosting, email deliverability, cron reliability, monitoring, and backup limitations; pass Phase 1 Acceptance Gate

---

## Phase 2 — UI/UX & Branding
- [x] **V2-201** — Update `Navbar`, `Footer`, `HomePage`, `MetaTags`, and PWA manifest with *"Beyond books. Beyond semesters."* branding while retaining `#4F46E5`, `#F8FAFC`, `Inter`
- [x] **V2-202** — Expose Marketplace, Demand Board, Mentorship, Resources, Campus Guide, and Campus Plus in navigation/homepage with clear *Coming Soon* states for unshipped modules
- [x] **V2-203** — Verify loading/error/empty states, responsive breakpoints (`375px`/`768px`/`1440px`), and keyboard accessibility

---

## Phase 3 — Marketplace V2 & Rentals
- [x] **V2-301** — Add `donate` listing type, `SavedListing` bookmarks, deterministic Demand Board matching, and verified-reference price comparison
- [x] **V2-302** — Implement `RentalTransaction` model + full rental lifecycle (`requested → accepted → terms_agreed → handover_confirmed → active → returned → completed` + `rejected/cancelled/overdue/disputed`) with atomic overlap concurrency protection
- [x] **V2-303** — Implement `ExchangeConfirmation` so `totalExchanges` and verified savings increment only upon confirmed exchange; build Rentals & Bookmarks UI + tests

---

## Phase 4 — Senior-Junior Mentorship Hub
- [x] **V2-401** — Implement `MentorProfile`, `MentorAvailability`, `MentorshipSession`, `MentorReview` models and `/mentors/*`, `/sessions/*` APIs with admin approval & actor-specific transitions
- [x] **V2-402** — Enforce atomic slot booking, post-completion-only reviews, reporting, private contact controls, and free pilot workflow; build Mentorship UI + tests

---

## Phase 5 — Academic Resource Library
- [x] **V2-501** — Implement `AcademicResource`, `ResourceBookmark`, `ResourceAccess`, `ResourceReport` models and `/resources/*` APIs
- [x] **V2-502** — Add magic-byte file signature validation, server-gated protected/expiring downloads (never raw public URLs for gated content), copyright report & takedown workflow; build Resources UI + tests

---

## Phase 6 — Campus Guide
- [x] **V2-601** — Implement `CampusGuideArticle`, `GuideBookmark`, `GuideFeedback` models and `/campus-guide/*` APIs with admin approval, corrections, and explicit *Student Advice* vs *Official University Policy* distinction; build UI + tests

---

## Phase 7 — Campus Plus Membership Pilot
- [x] **V2-701** — Implement `MembershipPlan`, `UserMembership`, `SessionCreditLedger` models, `/subscriptions/*` APIs, and `entitlement.middleware.ts`
- [x] **V2-702** — Implement admin-granted audited pilot access, expiry enforcement, atomic credit deduction, and Campus Plus comparison/usage UI (no real payments in pilot) + tests

---

## Phase 8 — Selective AI (Optional with Deterministic Fallbacks)
- [x] **V2-801** — Build `server/src/integrations/ai/` adapter with rate limiting, caching, PII stripping, user confirmation UI, and non-AI deterministic fallbacks for photo recognition, listing assistance, and matching

---

## Phase 9 — Unified Dashboard & Notifications
- [x] **V2-901** — Implement `Notification` model & `/notifications/*` APIs; consolidate `DashboardPage` across Listings, Demands, Saved, Rentals, Sessions, Saved Resources, Membership/Credits, Notifications, and Privacy

---

## Phase 10 — Admin & Moderation Expansion
- [x] **V2-1001** — Add `AdminAuditLog` and extend `/api/v1/admin/*` + `AdminPage` (incrementally across Phases 3–7) for rental disputes, mentor approvals, session reports, resource copyright takedowns, Campus Guide approvals, and audited pilot membership grants

---

## Phase 11 — Security, QA & Release Gates
- [x] **V2-1101** — Complete security/accessibility/performance hardening, automated CI enforcement, live local runtime verification, and release/rollback runbook (live Render/Vercel deployment deferred until explicit post-commit approval)
