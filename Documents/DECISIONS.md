# Architecture Decisions
## CampusBookExchange (V1 + V2 ADRs)

---

## ADR-001
**Decision:** MongoDB (Atlas M0) + Mongoose (`^9.11.2`) as the database layer.  
**Reason:** Zero upfront cost (512MB free tier), flexible schema evolution with backward-compatible defaults, and existing MERN codebase.

## ADR-002
**Decision:** Modular monolith: separate React 19 (Vite) client/PWA + Express 5 REST API (`/api/v1`), not Next.js or microservices.  
**Reason:** Clear API boundary, zero rewrite risk, and free-tier deployment on Vercel + Render.

## ADR-003
**Decision:** JWT in `localStorage` for SPA auth with server-side DB status/revocation checks in `auth.middleware.ts`.  
**Reason:** Works cleanly across separate Vercel/Render domains without cross-site cookie issues while allowing immediate revocation on password reset (`passwordChangedAt`) and suspension (`isActive: false`).  
**Trade-off:** XSS exposure remains possible if unsafe HTML is rendered; mitigated with Helmet CSP, strict no-`dangerouslySetInnerHTML` rule, and sanitized inputs. `httpOnly` cookie + refresh rotation remains an option if moved to same-site custom domain.

## ADR-004
**Decision:** Cloudinary for image storage and protected/proxied delivery for gated academic resources.  
**Reason:** 25GB free tier with CDN optimization. For gated/premium PDFs (Phase 5), raw public URLs must never be exposed directly — use backend-authorized streaming or short-lived signed URLs.

## ADR-005
**Decision:** Open Library API for ISBN auto-fill (proxied on backend) with manual entry fallback.  
**Reason:** Free, no API key required, never blocks listing creation.

## ADR-006
**Decision:** TanStack Query v5 for all client server state.  
**Reason:** Eliminates manual `useEffect`/`useState` fetch drift and centralizes caching/invalidation.

## ADR-007
**Decision:** Zod validation on both frontend (React Hook Form resolver) and backend (`validate` middleware).  
**Reason:** Note actual package split: client uses Zod v3 (`^3.25.76`) for `@hookform/resolvers` compatibility; server uses Zod v4 (`^4.6.7`).

## ADR-008
**Decision:** Render (BE) + Vercel (FE) + UptimeRobot health pings on `/api/health`.  
**Reason:** Zero upfront cost. Mitigates Render cold starts; cron reliability limitations are explicitly documented in `IMPLEMENTATION_PLAN_V2.md`.

## ADR-009
**Decision:** External WhatsApp/email links for peer contact + in-app notifications (`Notification` model in Phase 9), rather than real-time WebSocket chat.  
**Reason:** Avoids WebSocket state/cost overhead on free tiers while keeping coordination fast.

## ADR-010
**Decision:** Version all endpoints under `/api/v1/`.  
**Reason:** Backward compatibility across V1 and V2 clients.

## ADR-011
**Decision:** Soft delete (`isDeleted: true`, `deletedAt`) for user-created content and anonymized soft deletion for accounts.  
**Reason:** Preserves auditability, fraud investigation, and dispute evidence while honoring privacy/retention rules.

## ADR-012
**Decision:** Exact domain validation (`@jecrcu.edu.in`) + hashed 6-digit email OTP verification.  
**Reason:** Domain checks confirm suffix only; OTP proves inbox access (does not verify active enrollment).

## ADR-013
**Decision:** Demand Board included and linked with deterministic matching in V2.  
**Reason:** Solves two-sided marketplace cold-start without relying on AI.

## ADR-014
**Decision:** Strict server-side `campus` isolation derived from the authenticated user's verified campus.  
**Reason:** Prevents cross-campus data leakage via tampered `?campus=` query parameters or direct ID lookups.

## ADR-015
**Decision:** `node-cron` inside Express server for expiry/reminders with `Asia/Kolkata` timezone and duplicate-send guard.  
**Reason:** Zero extra infrastructure; supplemented by documented external cron limitation on sleeping free-tier hosts.

## ADR-016
**Decision:** `react-helmet-async` via shared `MetaTags.tsx` for dynamic listing/page metadata.  
**Reason:** Consistent SEO/social tags; crawler SSR/prerendering remains a V2/V3 edge enhancement.

## ADR-017
**Decision:** Encapsulated email service (`email.service.ts` / `integrations/email/`) defaulting to Nodemailer Gmail SMTP in dev/pilot.  
**Reason:** Zero upfront cost; isolated behind a service boundary so migrating to Resend/Brevo free tiers requires changing one adapter.

---

## V2 Architecture Decisions (ADR-018 to ADR-024)

## ADR-018 (V2 — Mentor Capability vs. Role)
**Decision:** Keep `User.role` as `'student' | 'admin'` and represent mentoring capability via `MentorProfile` (`status: 'pending' | 'approved' | 'suspended'`) + `isMentorApproved` flag.  
**Reason:** Mentors remain students subject to campus isolation and moderation without inflating RBAC role complexity.

## ADR-019 (V2 — Atomic Concurrency for Rentals & Sessions)
**Decision:** Use atomic MongoDB conditional updates (`findOneAndUpdate` / session transactions when replica set is available) for rental acceptance, mentor slot booking, and credit ledger debits.  
**Reason:** Prevents double-booking and negative credit balances under concurrent requests.

## ADR-020 (V2 — Confirmed Exchange Evidence)
**Decision:** Track `totalExchanges` and `estimatedSavings` only via confirmed `ExchangeConfirmation` / completed `RentalTransaction` records, and remove fabricated UI fallback numbers.  
**Reason:** Enforces honest metrics and prevents inflated traction claims.

## ADR-021 (V2 — Pilot Membership Without Live Payments)
**Decision:** Implement Campus Plus entitlements, expiry, and `SessionCreditLedger` server-side with admin-granted audited pilot access first; defer payment gateways until pilot validation.  
**Reason:** Avoids premature compliance, tax, refund, and settlement complexity before pricing and mentor supply are proven.

## ADR-022 (V2 — Optional Selective AI Behind Adapter Interface)
**Decision:** Place any AI integration behind `server/src/integrations/ai/` with deterministic non-AI fallbacks (ISBN, normalized titles, course codes), rate limits, caching, PII stripping, and mandatory user confirmation.  
**Reason:** AI outages or quota limits must never break core marketplace or academic flows.

## ADR-023 (V2 — Express 5 & TypeScript 7 Tooling Compatibility)
**Decision:** Use `tsx watch` instead of `ts-node-dev` for server dev, and sanitize `req.body`, `req.params`, and `req.query` in-place instead of `app.use(mongoSanitize())`.  
**Reason:** `ts-node-dev` fails on TypeScript 7 and `express-mongo-sanitize`'s middleware wrapper mutates Express 5's read-only `req.query` getter.

## ADR-024 (V2 — Vitest + Supertest + `mongodb-memory-server`)
**Decision:** Standardize backend and frontend automated tests on Vitest (replacing missing Jest config) with Supertest + `mongodb-memory-server` for isolated API/DB tests.  
**Reason:** Aligns test runner across `client` and `server` and avoids requiring external paid test databases in CI.
