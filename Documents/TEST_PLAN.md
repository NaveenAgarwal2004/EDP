# Test Plan
## CampusBookExchange V2

---

## Testing Stack
| Layer | Tool | Status |
|---|---|---|
| Backend integration & security | Vitest + Supertest + `mongodb-memory-server` | Active (`11` test suites in `server/tests/`) |
| Frontend unit & component | Vitest + React Testing Library + `jsdom` | Active (`11` test suites in `client/tests/`) |
| Full-stack runtime smoke | Compiled Node/Express server + Vite production preview HTTP verification | Active (verified locally in sandbox) |
| Static checks | `tsc --noEmit`, `npm run build`, `oxlint` | Active |

> **Verification Rule:** A test command that exits 0 with zero tests executed (e.g., `--passWithNoTests`) does NOT count as verification. Every phase must add and pass real assertions.

---

## 1. Phase 1 — Auth, Profiles, Privacy & Core Stabilization Tests
- **Domain Validation:** `@jecrcu.edu.in` accepted; `@gmail.com` and unconfigured domains rejected (`400`); `req.body.campus` cannot spoof campus.
- **OTP & Reset:** OTP hashed in DB, omitted from email subject line, 10-min expiry, replay rejected (`400`), resend rate-limited (`429`); password reset token expires in **30 minutes**.
- **Session Revocation & Suspension:**
  - Suspending a user (`isActive: false`) causes subsequent API calls with their previously valid JWT to fail (`401`/`403`).
  - Resetting a password sets `passwordChangedAt` and invalidates prior JWTs (`401`).
- **Campus Isolation & Privacy:**
  - `GET /api/v1/demands` never exposes `requester.phone` to unauthenticated guests.
  - Authenticated Campus A user passing `?campus=CampusB` on `/listings`, `/demands`, or `/search` still receives Campus A only.
  - `GET /api/v1/listings/:id` denies cross-campus reads and strips `lister.phone`/`lister.email` for unauthenticated or unverified callers.
  - `GET /api/v1/listings/:id` increments `viewCount` only (never `contactCount`); `PATCH /:id/contact` increments `contactCount`.
- **Profile, Privacy & Account Deletion:** Optional profile fields persist backward-compatibly; `showPhone`/`showEmail` privacy flags enforced; `DELETE /auth/account` anonymizes PII and rejects old tokens.
- **Honest Metrics:** `SocialProofCounter` displays exact API values (including `0`) and shows non-fabricated state on API error.

## 2. Phase 2 — UI/UX & Branding Tests
- Navbar & Homepage render Marketplace, Demand Board, and clearly labelled Coming Soon modules without broken routes.
- Responsive checks at `375px`, `768px`, and `1440px`; PWA manifest & PNG icons resolve (`200`).

## 3. Phase 3 — Marketplace V2 & Rentals Tests
- Donation (`donate`) listings, bookmarks (`SavedListing`), and Demand Board deterministic matches work end-to-end.
- Rental lifecycle enforces `requested → accepted → terms_agreed → handover_confirmed → active → returned → completed` and terminal/dispute branches.
- **Concurrency test:** Two parallel `accept` requests on overlapping dates result in one success (`200`) and one conflict (`409`); no double-booking.
- **Privacy test:** Non-participants cannot read private rental records (`403`).
- `totalExchanges` / verified savings increment **only** on `ExchangeConfirmation` / completed rental.

## 4. Phase 4 — Mentorship Hub Tests
- Student applies → Admin approves → Mentee requests slot → Mentor accepts → Completion confirmed → Review permitted only after `completed`.
- Concurrent booking on the same availability slot fails safely (`409`); actor-specific transition checks reject unauthorized state flips (`403`).

## 5. Phase 5 — Academic Resource Library Tests
- Magic-byte file validation rejects disguised non-PDF files (`400`).
- Approved resources discoverable within same campus; cross-campus reads fail (`403`/`404`).
- Unauthorized / free-tier requests to gated premium downloads fail (`403`); authorized downloads log `ResourceAccess`.
- Copyright report & admin takedown hides resource immediately.

## 6. Phase 6 — Campus Guide Tests
- Submissions require admin approval before public campus display; personal advice vs official policy badge rendered; helpfulness & corrections work.

## 7. Phase 7 — Campus Plus Membership Pilot Tests
- Free features remain accessible without membership.
- Admin pilot grant creates `UserMembership` + audit log; expired memberships lose premium access; atomic `SessionCreditLedger` prevents negative/double-spent credits; client payloads cannot forge entitlements.

## 8. Phase 8–11 — Selective AI, Dashboard, Admin & Release Gate Tests
- AI adapter works with mocked/disabled provider via deterministic non-AI fallback; PII stripped from prompts; user confirmation required.
- Unified dashboard tabs load real data across all modules; admin audit logs record moderation actions.
- Automated CI runs backend + frontend typechecks, linting, builds, and integration/UI tests in `.github/workflows/ci.yml`; Phase 11 verifies `/api/health`, Helmet/CORS headers, Express 5 NoSQL sanitization, expiry cron job execution, semantic accessibility landmarks, and live local runtime HTTP serving of both backend API and built frontend PWA assets.
