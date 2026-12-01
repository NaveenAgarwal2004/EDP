# Security Requirements
## CampusBookExchange

---

## 1. Authentication Security

### Password Hashing
- bcrypt, salt rounds: **12**. Never store or log plaintext passwords.
- Pre-save Mongoose hook handles hashing — password is never raw in any service.

### OTP Security
- 6-digit numeric OTP generated with `crypto.randomInt(100000, 999999)`
- OTP is **hashed with bcrypt (rounds: 10)** before storing in `emailVerifyOtp` field
- Expiry: **10 minutes** from generation (`emailVerifyOtpExpiry`)
- Compared with `bcrypt.compare(inputOtp, storedHashedOtp)` — never plaintext compare
- OTP and its expiry are cleared from the user document immediately after successful verification
- Maximum 3 resend attempts per hour per email (rate limited)
- Never return `emailVerifyOtp` or `emailVerifyOtpExpiry` in any API response

### Password Reset Token
- Generated with `crypto.randomBytes(32).toString('hex')` — 64-char hex string
- **Hashed with bcrypt (rounds: 10)** before storing in `passwordResetToken`
- Expiry: **30 minutes** from generation
- Token sent in URL: `https://app.com/reset-password?token=<raw_token>`
- On reset: hash the incoming token, compare with stored hash, verify expiry
- Token and expiry cleared immediately after successful reset
- After reset, all existing JWTs for that user remain valid (MVP). v2: track JWT issued-at vs password-changed-at.

### JWT
- Signed with `JWT_SECRET` — minimum **64 characters**, cryptographically random
- Generate: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
- Payload: `{ userId, role, campus }` only — no sensitive data
- Expiry: `7d`
- MVP: stored in `localStorage`. Known XSS risk — mitigated by helmet CSP + input sanitization + no `dangerouslySetInnerHTML`.
- **v2:** Move to httpOnly cookies with refresh token rotation

### Rate Limiting
```ts
// Auth routes (signup, login, forgot-password)
rateLimit({ windowMs: 15 * 60 * 1000, max: 5 })

// OTP resend
rateLimit({ windowMs: 60 * 60 * 1000, max: 3 })

// Search
rateLimit({ windowMs: 60 * 1000, max: 30 })

// ISBN lookup
rateLimit({ windowMs: 60 * 1000, max: 10 })

// Upload
rateLimit({ windowMs: 60 * 1000, max: 5 })
```

---

## 2. Authorization

### Ownership Checks (Service Layer)
```ts
const listing = await Listing.findOne({ _id: id, isDeleted: false });
if (!listing) throw new ApiError(404, 'Listing not found');
if (listing.lister.toString() !== req.user.userId) throw new ApiError(403, 'Not authorized');
```

### Middleware Stack (per route)
- `authMiddleware` — verifies JWT, attaches `req.user = { userId, role, campus }`
- `emailVerifiedMiddleware` — checks `req.user.isEmailVerified` (for listing creation + contact access)
- `adminMiddleware` — checks `req.user.role === 'admin'`
- Admin routes: **both** `authMiddleware` + `adminMiddleware`
- Listing/demand creation: **both** `authMiddleware` + `emailVerifiedMiddleware`

### Contact Info Gating
- Lister's phone and email: **never** in `GET /api/v1/listings` (list view)
- Only in `GET /api/v1/listings/:id` when `req.user` exists and `req.user.isEmailVerified === true`
- Service selects contact info conditionally:
```ts
const fields = includeContact
  ? 'name phone email'
  : 'name';   // never phone/email for unauth or unverified
listing.lister = await User.findById(listing.lister).select(fields);
```

### Campus Scoping
- `campus` included in JWT payload — no extra DB lookup per request
- Every listing/demand query enforced at service layer:
```ts
// Never bypass this
const filter = { campus: req.user.campus, isDeleted: false, ...additionalFilters };
```
- Admin routes exempt from campus scope (they see all campuses)

---

## 3. Input Validation & Sanitization

### Zod (All Mutating Routes)
```ts
export const validate = (schema: ZodSchema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(apiResponse(false, 'Validation failed', result.error.flatten()));
  }
  req.body = result.data;  // Clean typed data replaces raw body
  next();
};
```

### NoSQL Injection
```ts
import mongoSanitize from 'express-mongo-sanitize';
app.use(mongoSanitize());  // Strips $ and . from req.body, req.query, req.params
```

### XSS
- `helmet()` sets Content-Security-Policy
- React renders user content as text by default — no `dangerouslySetInnerHTML` anywhere
- Mongoose `trim: true` on all String fields
- Course code auto-uppercased server-side: `courseCode: value.toUpperCase()`

---

## 4. HTTP Security Headers

```ts
import helmet from 'helmet';
app.use(helmet());
// Sets: CSP, X-Frame-Options: DENY, X-Content-Type-Options: nosniff,
//       Strict-Transport-Security, Referrer-Policy: no-referrer
```

---

## 5. CORS

```ts
app.use(cors({
  origin: process.env.FRONTEND_URL,   // Exact Vercel URL, no wildcard
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));
```

---

## 6. File Upload Security

| Check | Rule |
|---|---|
| MIME type | `image/jpeg`, `image/png`, `image/webp` only |
| File size | Max **5MB** per file |
| File count | Max **3 files** per request |
| Storage | `multer.memoryStorage()` — never written to server disk |
| Destination | Streamed directly to Cloudinary |

```ts
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed'));
  },
});
```

---

## 7. Environment & Secrets

### Rules
- `.env` in `.gitignore` — never committed
- `.env.example` committed — placeholder values only
- `config/env.ts` validates all required vars at startup (Zod) — server crashes fast if missing
- Never log env variable values — not even in dev
- Client-side: only `VITE_` prefixed vars. Zero server secrets in frontend code.

### Sensitive Fields — Never in API Responses
Add to all user query selects:
```
-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry
```

---

## 8. Database Security

### MongoDB Atlas
- [ ] IP whitelist: **only Render's outbound IP** (not `0.0.0.0/0`)
- [ ] Dedicated DB user: `readWrite` on `campusbookexchange` database only — never the Atlas admin
- [ ] Enable Atlas automated daily backups

### Mongoose Patterns
```ts
// Always exclude sensitive fields
User.findById(id).select('-passwordHash -emailVerifyOtp -passwordResetToken');

// Lean for read-only
Listing.find(filter).lean();

// Populate only what's needed
Listing.findById(id).populate('lister', 'name phone email');
```

---

## 9. Email Security

- Gmail App Password (not the account password) in `EMAIL_APP_PASSWORD`
- OTP emails: **do not include the OTP in the subject line** (visible in phone notifications)
- Password reset links expire in 30 minutes and are one-time use
- Never send lister's contact info via email — send only a "someone is interested" notification
- Email sending errors are logged but never exposed to the client response

---

## 10. Sentry Error Tracking

Backend:
```ts
import * as Sentry from '@sentry/node';
Sentry.init({ dsn: process.env.SENTRY_DSN, environment: process.env.NODE_ENV });
// Add before errorHandler:
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

Frontend:
```ts
import * as Sentry from '@sentry/react';
Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN, integrations: [Sentry.browserTracingIntegration()] });
```

Never capture: passwords, OTPs, tokens, phone numbers, or full email addresses in Sentry events.

---

## 11. Production Checklist

### Before Going Live
- [ ] `NODE_ENV=production` on Render
- [ ] `JWT_SECRET` is fresh 64-char random string (not the dev placeholder)
- [ ] `FRONTEND_URL` is exact Vercel production URL (no trailing slash)
- [ ] MongoDB Atlas IP whitelist set to Render IP
- [ ] Cloudinary folder named `campus-book-exchange/listings` exists
- [ ] `helmet()` active
- [ ] `express-mongo-sanitize()` active
- [ ] Rate limiters active on all route groups
- [ ] No `console.log` in any production code path
- [ ] `errorHandler.ts` hides stack traces in production
- [ ] Sentry DSNs set on both Vercel (VITE_SENTRY_DSN) and Render (SENTRY_DSN)
- [ ] UptimeRobot pinging `/api/health` every 5 minutes
- [ ] `.env` not committed; `.env.example` up to date
- [ ] `select(...)` excluding sensitive fields verified on all user-returning endpoints
