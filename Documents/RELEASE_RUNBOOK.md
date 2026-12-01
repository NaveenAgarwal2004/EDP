# CampusBookExchange V2 — Release Runbook & Rollback Guide

## 1. Pre-Release Mandatory Gate Checklist
Before deploying or merging `feature/campus-v2` into `main`, verify all checks pass on clean builds:

- [ ] **Backend TypeScript & Build:** `cd server && npx tsc --noEmit && npm run build` (`0` errors)
- [ ] **Backend Automated Suite:** `cd server && npm test` (`11` test files passing; no skipped or `--passWithNoTests`)
- [ ] **Frontend Typecheck & Lint:** `cd client && npx tsc --noEmit && npm run lint` (`0` errors, `0` warnings)
- [ ] **Frontend Automated Suite:** `cd client && npm test` (`11` test files passing)
- [ ] **Frontend Production & PWA Build:** `cd client && npm run build` (`dist/` + `dist/sw.js` generated)
- [ ] **CI Workflow Green:** `.github/workflows/ci.yml` passes both `server` and `client` jobs on push/PR.

---

## 2. Production Environment & Security Checklist
1. **Secrets & Runtime (`server` on Render):**
   - `NODE_ENV=production`
   - Fresh 64+ character `JWT_SECRET` (never reuse test or V1 keys)
   - Exact `FRONTEND_URL=https://<your-vercel-domain>` (no trailing slash, no wildcard `*`)
   - `ALLOWED_EMAIL_DOMAINS=jecrcu.edu.in`
   - `ENABLE_CRON=true`
   - `AI_ENABLED=false` unless `GEMINI_API_KEY` quota and monitoring are verified (deterministic fallbacks work cleanly with `AI_ENABLED=false`).
2. **Database & Storage:**
   - MongoDB Atlas M0: enable IP restriction, create dedicated least-privilege DB user, and take an explicit export/backup prior to production cutover.
   - Cloudinary: use authenticated/private delivery for gated Campus Plus PDFs; public listings limited to 3 images (`max 5MB`).
3. **Email & Cron Reliability (Free-Tier Mitigations):**
   - Monitor Gmail SMTP daily quota (~500/day); swap `server/src/services/email.service.ts` to Resend/Brevo if bounce/throttle rates increase.
   - Configure an external 5-minute uptime monitor (e.g., UptimeRobot) on `GET /api/health` so Render's free tier does not miss 6:00 AM IST cron jobs (`runListingExpiryJob`).
4. **Sentry & Error Hiding:**
   - Verify `SENTRY_DSN` & `VITE_SENTRY_DSN` are configured; `errorHandler` hides internal stack traces when `NODE_ENV=production`.

---

## 3. Smoke Verification After Deploy / Local Run
1. Probe backend health:
   ```bash
   curl -s http://localhost:5000/api/health
   # Expected: {"status":"ok","uptimeSeconds":...,"dbConnected":true,"ts":...}
   ```
2. Probe public plans & active feed:
   - `GET /api/v1/subscriptions/plans` returns `Campus Free` and `Campus Plus (Pilot)` with `isIllustrativeHypothesis: true`.
   - `GET /api/v1/listings` returns same-campus approved listings without phone numbers or emails.
3. Open frontend (`/`, `/listings`, `/mentors`, `/resources`, `/campus-guide`, `/campus-plus`, `/dashboard`, `/admin`) and confirm service worker + manifest load cleanly (`200 OK`).

---

## 4. Rollback Procedure
If any critical bug, auth regression, or service degradation occurs post-release:

1. **Immediate Feature Flag Mitigation (Zero Redeploy if Env Var Change Suffices):**
   - If optional AI causes errors or quota exhaustion: set `AI_ENABLED=false` on Render and restart service — deterministic fallbacks continue automatically.
   - If Cron triggers unexpectedly: set `ENABLE_CRON=false` and restart service.
2. **Backend Rollback (Render):**
   - In Render Dashboard → **Events / Deploys** → select the last verified green deploy (or V1 commit on `main`) → click **Rollback to this deploy**.
3. **Frontend Rollback (Vercel):**
   - In Vercel Dashboard → **Deployments** → promote the previous verified deployment cleanly in 1 click.
4. **Git Branch Preservation:**
   - `main` remains intact; revert or hotfix strictly on `feature/campus-v2` and re-run the Section 1 gate before re-promoting.
5. **Data Safety:**
   - V2 additive collections (`RentalTransaction`, `ExchangeConfirmation`, `MentorProfile`, `AcademicResource`, `CampusGuideArticle`, `UserMembership`, `Notification`, `AdminAuditLog`) and backward-compatible `User`/`Listing` defaults do not break V1 queries, allowing safe code rollback without destructive DB drops.

