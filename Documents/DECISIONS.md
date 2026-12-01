# Architecture Decisions
## CampusBookExchange

---

## ADR-001
**Decision:** MongoDB (Atlas M0) as the database.
**Reason:** Free 512MB; flexible schema fits listing data with varying fields; MERN expertise; Atlas handles ops.
**Trade-off:** Less relational integrity than Postgres. Mitigated with explicit Mongoose schemas and TypeScript interfaces.

---

## ADR-002
**Decision:** Separate React (Vite) frontend + Node.js/Express backend, not Next.js.
**Reason:** Developer expertise is MERN. Decoupled architecture = independent deployment + scaling. Clear API boundary is good practice and easier to reason about for a solo developer.
**Trade-off:** Two deployments to manage. Mitigated by Vercel (FE) + Render (BE) auto-deploying from GitHub — one push covers both.

---

## ADR-003
**Decision:** JWT in localStorage for auth (MVP). Move to httpOnly cookie in v2.
**Reason:** Simplest stateless auth for REST + SPA. No session store needed.
**Trade-off:** XSS risk. Mitigated by: helmet CSP, express-mongo-sanitize, never storing sensitive data in payload, no dangerouslySetInnerHTML on frontend.
**v2 plan:** httpOnly cookies + refresh token rotation.

---

## ADR-004
**Decision:** Cloudinary for image storage.
**Reason:** 25GB free tier; built-in CDN + auto-optimization; multer-storage-cloudinary makes server-side upload trivial.
**Upgrade path:** Already on Cloudinary when paid tier becomes necessary — no migration needed.

---

## ADR-005
**Decision:** Open Library API for ISBN auto-fill.
**Reason:** Completely free, no API key, returns title/author/cover/year. Proxied through backend to avoid CORS.
**Fallback:** If ISBN not found, user fills in fields manually. Never a hard blocker.

---

## ADR-006
**Decision:** TanStack Query v5 for all server state on frontend.
**Reason:** Built-in caching, loading/error states, and mutation invalidation. Eliminates repetitive useEffect + useState patterns.

---

## ADR-007
**Decision:** Zod for validation on both frontend (RHF resolver) and backend (validate middleware).
**Reason:** TypeScript-first; single library across the stack; inferred types from schema; composable.

---

## ADR-008
**Decision:** Render (BE) + Vercel (FE) for deployment.
**Reason:** Both free; both auto-deploy from GitHub.
**Render cold start mitigation:** UptimeRobot pings `/api/health` every 5 minutes for free.

---

## ADR-009
**Decision:** External WhatsApp/email link for contact, not in-app chat.
**Reason:** Eliminates WebSocket complexity. WhatsApp is universally used by Indian college students. Pre-filled link is frictionless.
**Future v2:** In-app messaging once user base justifies the complexity.

---

## ADR-010
**Decision:** All API routes under `/api/v1/` from day one.
**Reason:** When the listing response shape changes (adding multi-campus, new fields, schema migrations), v2 endpoints can coexist with v1 without breaking existing clients. One line of change at the router level. This is the kind of decision that's free now and costs weeks to retrofit.
**Pattern:**
```ts
app.use('/api/v1', v1Router);
// Future: app.use('/api/v2', v2Router);
```

---

## ADR-011
**Decision:** Soft delete for all user-created content (listings, demand posts).
**Reason:**
1. Analytics — deleted listing data is still valuable (what was listed, when, how many views before deletion).
2. Recovery — if a user accidentally deletes a listing, admin can restore it.
3. Fraud detection — if a spammer deletes their content, we still have it for investigation.
4. Marketplace integrity — marking as `isDeleted: true` + filtering in queries is safer than permanent deletion.
**Pattern:** `{ isDeleted: false }` in every query. Admin can view deleted content.

---

## ADR-012
**Decision:** Email OTP verification on signup (not just domain check).
**Reason:** A domain check (`@jecrc.ac.in`) only proves the domain exists. An OTP proves the person actually has access to that email inbox. This is the minimum trust required for a platform where students share personal contact information. Without verified emails, anyone can register with a fake campus address.
**Implementation:**
- 6-digit numeric OTP, hashed with bcrypt (rounds: 10) before storing
- 10-minute expiry
- Maximum 3 resend attempts per hour (rate limited)
- `isEmailVerified: false` users can browse but cannot list or access contact info
**Trade-off:** Adds one step to signup. Justified by significantly higher trust on the platform.

---

## ADR-013
**Decision:** Demand Board is in MVP, not deferred.
**Reason:** CampusBookExchange is a two-sided marketplace. The classic cold-start problem: no listings → seekers leave → no listers. The demand board breaks this by showing *supply side* what's actually needed. A lister who sees "3 students looking for HK Dass Vol 1" has a strong reason to list their copy. This feature requires minimal development (one model, two routes, simple UI) but dramatically improves launch dynamics.
**This is also a key differentiator** — no competitor has a demand board.

---

## ADR-014
**Decision:** Campus field on User and Listing models from day 1.
**Reason:** The platform launches with one campus but must be architected to support many. Adding a `campus` field later requires a database migration, updating every query and index, and re-testing the entire application. Adding it now costs 5 minutes (one field in two schemas, one filter in every query). When JECRC works, adding Manipal Jaipur is just: add a campus to the allowed list and update the signup dropdown.
**Implementation:**
- `campus` stored in JWT payload — avoids a DB lookup on every request
- All listing/demand queries automatically scoped: `{ campus: req.user.campus }`
- Campus list managed as an env var or admin-managed collection
**Current value:** `"JECRC University"` (hardcoded in signup for now)

---

## ADR-015
**Decision:** node-cron (inside the Express server) for listing expiry, not a separate service.
**Reason:** For MVP scale (< 1,000 listings), a cron job inside the same Node process is perfectly adequate. No additional infrastructure, no additional free-tier concern, no deployment complexity. Runs once daily at 6 AM IST.
**Upgrade path:** If the platform scales to 50k+ listings, migrate to a dedicated job queue (BullMQ + Redis). The service (`listingExpiry.cron.ts`) is already abstracted and can be moved with minimal change.

---

## ADR-016
**Decision:** react-helmet-async for dynamic Open Graph meta tags on listing detail pages.
**Reason:** When a student shares a listing URL on WhatsApp, WhatsApp crawls the URL and renders a preview card (og:title, og:image, og:description). Without these tags, the preview is blank — a missed opportunity for free viral distribution. Every listing shared on WhatsApp is effectively a free advertisement. This takes 30 minutes to implement and has compounding value.
**Note:** Since this is a React SPA (not SSR), OG tags won't be read by WhatsApp's crawler unless we add SSR or prerendering. Two options: (1) use Vercel's edge functions to prerender listing pages, or (2) accept that only browsers that execute JS see the meta (still useful for GA tracking). For MVP, implement the tags and note the prerender as a v2 task.

---

## ADR-017
**Decision:** Nodemailer with Gmail SMTP for all transactional emails (MVP).
**Reason:** Free (Gmail allows ~500 emails/day via SMTP), zero setup beyond an App Password, sufficient for campus scale.
**Upgrade path at scale:** Move to Resend or Brevo (free tier: 300/day, then cheap paid) when deliverability matters for growth. Email service is encapsulated in `email.service.ts` — swapping providers is one file change.
