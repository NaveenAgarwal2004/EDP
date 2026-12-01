# Security Requirements
## CampusBookExchange V2

---

## 1. Authentication & Session Security

### Domain & Verification Policy
- Confirmed student email suffix: **`@jecrcu.edu.in`** (configured via `ALLOWED_EMAIL_DOMAINS` exact domain match; optional `CAMPUS_DOMAIN_MAP` maps domains to canonical campus names).
- **Truthfulness Constraint:** Domain + OTP verification proves **inbox access** at that domain, not official university enrollment status.
- Never allow `req.body.campus` on signup to override the domain-resolved campus.

### Password Hashing
- `bcryptjs` with **12 salt rounds** (updated from V1's 10 rounds in Phase 1). Never log or return `passwordHash`.

### OTP Security
- 6-digit numeric OTP generated via `crypto.randomInt(100000, 999999)`.
- Hashed with `bcryptjs` (10 rounds) before storing in `emailVerifyOtp`; expires in **10 minutes**; cleared immediately upon verification.
- **Never include the OTP in the email subject line** (prevents lock-screen notification leakage).
- Rate limited: `otpResendLimiter` max **3 requests / hour**.

### Password Reset Token & Session Revocation
- 64-char hex token (`crypto.randomBytes(32).toString('hex')`), bcrypt-hashed before storage (`passwordResetToken`).
- Expiry: **30 minutes** (aligns `auth.controller.ts` and `email.service.ts` with security spec).
- On successful password reset, set `user.passwordChangedAt = new Date()` so all previously issued JWTs are rejected (`token.iat < passwordChangedAt`).

### JWT & Auth Middleware
- Payload: `{ userId, role, campus }` (minimal claims). Expiry: `7d`.
- `requireAuth` and `optionalAuth` must verify the user record in MongoDB (`isActive === true`, `isDeleted !== true`, and `iat >= passwordChangedAt`) and attach live `role`, `campus`, and `isEmailVerified`.
- Suspended (`isActive: false`) or deleted (`isDeleted: true`) users must receive `401`/`403` immediately even with an unexpired token.

### Account Deletion & Retention
- `DELETE /api/v1/auth/account` marks `isDeleted: true`, `isActive: false`, `deletedAt: new Date()`, revokes sessions, and anonymizes personal identifiers (`name`, `email`, `phone`, `bio`, `avatarUrl`) while retaining anonymized transaction/audit references required for active rental disputes and moderation integrity.

---

## 2. Authorization, Privacy & Campus Isolation

### Server-Side Campus Isolation
- Authenticated list/search/detail endpoints must scope strictly to `req.user.campus` — never let `?campus=` query parameters override `req.user.campus` (admin routes exempt).
- `GET /api/v1/listings/:id` and `PATCH /api/v1/listings/:id/contact` must enforce campus isolation when the listing belongs to a different campus.

### Contact Info & Privacy Protection
- `GET /api/v1/listings` (feed) never includes `lister.phone` or `lister.email`.
- `GET /api/v1/demands` never exposes `requester.phone` to unauthenticated or unverified callers; phone/contact sharing respects user privacy flags (`showPhone`, `showEmail`, `profileVisibility`).
- Only authenticated, email-verified, same-campus users can view seller contact details (subject to seller privacy controls).

### Ownership, Actor Transitions & Entitlements (V2)
- Ownership checks happen in the **service layer** (`listing`, `demand`, `rental`, `mentorship`, `resource`, `campus-guide`).
- Rental and mentorship state transitions must enforce **actor-specific** permissions and **atomic concurrency locks** (`findOneAndUpdate` / transaction) so two concurrent requests cannot double-book the same listing or mentor slot.
- **Campus Plus / Premium Resources:** Server-side `entitlement.middleware.ts` checks `UserMembership` status/expiry and deducts `SessionCreditLedger` atomically. Client-side state can never grant entitlements.

---

## 3. Input Validation, File Upload & NoSQL/XSS Protection
- All mutating routes use Zod (`validate(schema)`) and validate MongoDB `ObjectId` route params (`mongoose.Types.ObjectId.isValid(id)` → `400`).
- **Express 5 NoSQL Sanitization:** Run `mongoSanitize.sanitize(req.body)`, `mongoSanitize.sanitize(req.params)`, and `mongoSanitize.sanitize(req.query)` in-place inside middleware (never `app.use(mongoSanitize())` which fails on Express 5's read-only `req.query` getter).
- **Uploads (Images & Academic PDFs):**
  - `multer.memoryStorage()`, size caps (5MB images, max 3 images; bounded PDF cap for resources).
  - Validate **both MIME type and magic-byte file signatures** before forwarding to storage (Phase 5).
  - Restrict listing `images[]` URLs to trusted Cloudinary/Open Library origins rather than arbitrary external URLs.
  - Gated/premium resources must use protected storage or backend-authorized expiring/proxied downloads — never expose raw public URLs.

---

## 4. HTTP Headers, CORS, Rate Limiting & Error Tracking
- `helmet()` active; `cors({ origin: env.FRONTEND_URL, credentials: true })` (no wildcard).
- Rate limiters: `authLimiter` (5 / 15m), `otpResendLimiter` (3 / 1h), `searchLimiter` (30 / 1m), `isbnLimiter` (10 / 1m), `uploadLimiter` (5 / 1m), `generalLimiter` (100 / 15m), plus AI endpoint limiter (Phase 8).
- **Sentry Ordering:** `Sentry.setupExpressErrorHandler(app)` must be registered **after** `/api/v1` routes and **before** `errorHandler`. Never send passwords, OTPs, tokens, phone numbers, or raw PII to Sentry or external AI APIs.

---

## 5. Production Checklist
- [ ] `NODE_ENV=production`, fresh 64+ char `JWT_SECRET`, exact `FRONTEND_URL`
- [ ] `ALLOWED_EMAIL_DOMAINS=jecrcu.edu.in` verified
- [ ] Atlas IP restriction / dedicated least-privilege DB user + backups verified
- [ ] Email SMTP / Resend / Brevo deliverability verified (no OTP in subject)
- [ ] `Sentry.setupExpressErrorHandler` registered after routes; stack traces hidden in production
- [ ] All user-returning queries explicitly `.select('-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry')`
- [ ] Protected resources gated server-side; copyright takedown tested
- [ ] Automated CI security & authorization tests passing
