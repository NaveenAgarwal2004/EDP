# Test Plan
## CampusBookExchange

---

## Testing Tools

| Layer | Tool |
|---|---|
| Backend integration | Jest + Supertest |
| Frontend components | Vitest + React Testing Library |
| Manual API | Thunder Client (VS Code) |
| Manual UI | Chrome DevTools Responsive Mode |
| Email testing | Mailtrap (free) or Gmail in dev |

---

## 1. Authentication

### Signup — `POST /api/v1/auth/signup`
- [ ] Valid campus email + strong password → `201`, OTP email sent, `isEmailVerified: false`
- [ ] Non-campus email domain → `400` "Please use your college email"
- [ ] Duplicate email → `409`
- [ ] Weak password (< 8 chars) → `400`
- [ ] Missing field → `400`
- [ ] 6th attempt from same IP within 15 min → `429`

### OTP Verification — `POST /api/v1/auth/verify-otp`
- [ ] Correct OTP within 10 min → `200`, `isEmailVerified: true`
- [ ] Correct OTP after 10 min → `400` "OTP has expired"
- [ ] Wrong OTP → `400` "Invalid OTP"
- [ ] OTP already used (replay) → `400`
- [ ] Resend OTP → new OTP sent, old OTP invalidated
- [ ] 4th resend attempt within 1 hour → `429`

### Login — `POST /api/v1/auth/login`
- [ ] Valid credentials + verified → `200` + JWT (payload has `userId`, `role`, `campus`)
- [ ] Valid credentials + unverified → `403` "Please verify your email first"
- [ ] Wrong password → `401`
- [ ] Non-existent email → `401` (same message as wrong password)
- [ ] Missing field → `400`

### Password Reset
- [ ] `POST /forgot-password` with registered email → `200`, reset email sent
- [ ] `POST /forgot-password` with unregistered email → `200` (don't reveal if email exists)
- [ ] `POST /reset-password` with valid token within 30 min → `200`, password updated
- [ ] `POST /reset-password` with expired token → `400`
- [ ] `POST /reset-password` with already-used token → `400`
- [ ] After reset, old password does not work
- [ ] After reset, new password works

### Auth Middleware
- [ ] Valid JWT → `req.user` attached, request proceeds
- [ ] Expired JWT → `401`
- [ ] Malformed JWT → `401`
- [ ] Missing Authorization header → `401`
- [ ] Tampered payload → `401`

### Email Verified Middleware
- [ ] Unverified user tries to create listing → `403` "Please verify your email"
- [ ] Unverified user tries to access contact info → `403`
- [ ] Verified user → proceeds normally

---

## 2. Listing Tests

### Create — `POST /api/v1/listings`
- [ ] Auth + verified, all fields → `201` + listing with `campus` copied from user, `expiresAt = now + 60d`
- [ ] Auth + verified, with 3 images → `images[]` has 3 Cloudinary URLs
- [ ] Auth + verified, with `courseCode` → stored and searchable
- [ ] Unauth → `401`; Unverified → `403`
- [ ] Missing required field → `400`
- [ ] Negative price → `400`
- [ ] `PlatformStats.totalListings` incremented by 1

### Read All — `GET /api/v1/listings`
- [ ] Returns only `active`, `isDeleted: false` listings for the current campus
- [ ] Soft-deleted listings do NOT appear
- [ ] Sold/expired listings do NOT appear in this endpoint
- [ ] Pagination: `page=2&limit=6` returns correct slice + pagination metadata (`total`, `pages`, `hasNext`)

### Read Single — `GET /api/v1/listings/:id`
- [ ] No auth → `200`, `lister.phone` and `lister.email` are null/omitted; `viewCount` incremented
- [ ] Auth + verified → `200`, contact info present
- [ ] Auth + unverified → contact info omitted
- [ ] Non-existent ID → `404`
- [ ] Soft-deleted listing → `404`

### Update — `PUT /api/v1/listings/:id`
- [ ] Owner updates → `200` + updated fields
- [ ] Non-owner → `403`; Unauth → `401`

### Soft Delete — `DELETE /api/v1/listings/:id`
- [ ] Owner deletes → `200`, `isDeleted: true` in DB, listing gone from `GET /listings`
- [ ] Non-owner → `403`; Unauth → `401`
- [ ] Verify: document still exists in DB with `isDeleted: true`

### Status Update — `PATCH /api/v1/listings/:id/status`
- [ ] Owner marks `sold` → status changes; `PlatformStats.totalExchanges` incremented
- [ ] Owner marks `active` again → back in active feed
- [ ] Non-owner → `403`

### Renew — `PATCH /api/v1/listings/:id/renew`
- [ ] Owner renews → `expiresAt` reset to `now + 60 days`, status set to `active`
- [ ] Non-owner → `403`

---

## 3. Demand Board Tests

### Create — `POST /api/v1/demands`
- [ ] Auth + verified → `201`, demand stored with `campus` from user, `expiresAt = now + 30d`
- [ ] Unauth → `401`; Unverified → `403`
- [ ] Missing `bookTitle` → `400`

### Read — `GET /api/v1/demands`
- [ ] Returns only `open`, `isDeleted: false` demands for the correct campus
- [ ] Fulfilled/expired demands don't appear

### Fulfill — `PATCH /api/v1/demands/:id/fulfill`
- [ ] Owner marks fulfilled → `status: 'fulfilled'`, disappears from board
- [ ] Non-owner → `403`

### Soft Delete
- [ ] Owner deletes → `isDeleted: true`, disappears from board

---

## 4. Search & Filter Tests — `GET /api/v1/search`

- [ ] `?q=algorithms` → matches title containing "algorithms"
- [ ] `?q=CLRS` → regex fallback matches "Cormen" or "Algorithms" (not just exact word)
- [ ] `?q=978026` → partial ISBN regex match
- [ ] `?courseCode=CS301` → returns only listings with that course code
- [ ] `?semester=3rd` → filtered correctly
- [ ] `?condition=New` → only New condition
- [ ] `?type=rent` → only rent listings
- [ ] `?condition=Good&type=sell` → AND filter (not OR)
- [ ] `?sort=price_asc` → ascending price order
- [ ] `?sort=price_desc` → descending price order
- [ ] `?sort=newest` → most recent first
- [ ] `?sort=expiring_soon` → soonest `expiresAt` first
- [ ] `?q=nonexistent` → empty `items: []`, no 404
- [ ] Results are always campus-scoped (never shows another campus's listings)
- [ ] Pagination metadata present in all responses

---

## 5. Email Notification Tests

- [ ] Signup → OTP email received (check Mailtrap in dev)
- [ ] Forgot password → reset email received with valid link
- [ ] Contact click (lister's contact accessed) → lister receives notification email
- [ ] Contact email is fire-and-forget — API response is not delayed by email sending
- [ ] Listing expiring in 15 days → cron sends reminder email to lister
- [ ] Listing past `expiresAt` → cron sets `status: 'expired'`

---

## 6. Cron Job Tests

- [ ] Manually set a listing's `expiresAt` to yesterday → run cron → status becomes `expired`
- [ ] Manually set `expiresAt` to 10 days from now → run cron → reminder email sent
- [ ] Already-expired listing not processed twice
- [ ] Expired demand post status set to `expired`
- [ ] Cron does not crash on empty results

---

## 7. Image Upload Tests — `POST /api/v1/upload/images`

- [ ] Upload 1 valid JPEG (< 5MB) → `200` + array with 1 Cloudinary URL
- [ ] Upload 3 valid images → `200` + array with 3 URLs
- [ ] Upload 4 images → `400` "Maximum 3 images allowed"
- [ ] Upload file > 5MB → `400`/`413`
- [ ] Upload PDF → `400` "Only image files allowed"
- [ ] Unauthenticated → `401`; Unverified → `403`

---

## 8. Stats Tests — `GET /api/v1/stats`

- [ ] Returns `{ totalUsers, totalListings, totalExchanges, estimatedSavings }`
- [ ] Public endpoint — no auth required
- [ ] Increments when: user signs up, listing created, listing marked sold
- [ ] Never decrements (use append-only approach for stats)

---

## 9. Platform Stats Integration

- [ ] `PlatformStats` singleton exists after first server start
- [ ] `totalUsers` increments on signup
- [ ] `totalListings` increments on listing creation
- [ ] `totalExchanges` increments when listing marked sold
- [ ] Stats page on homepage reflects near-real-time values

---

## 10. Admin Tests

- [ ] Admin can access all `/api/v1/admin/*` routes
- [ ] Student accessing admin routes → `403`
- [ ] Unauth accessing admin routes → `401`
- [ ] Admin can see soft-deleted listings (query includes `isDeleted: true`)
- [ ] Admin force-deletes a listing → hard delete from DB
- [ ] Admin resolves a report → `status: 'resolved'`
- [ ] Admin deactivates a user → user cannot login

---

## 11. Security Tests

- [ ] `passwordHash` never returned in any API response
- [ ] `emailVerifyOtp`, `passwordResetToken` never returned in any API response
- [ ] `$` in query param → sanitized, no MongoDB error
- [ ] `<script>` tag in book title → stored safely, rendered as text (no XSS)
- [ ] CORS: request from `http://evil.com` → blocked
- [ ] Listing from Campus A not visible in Campus B's search
- [ ] User A cannot update/delete User B's listing (ownership check in service)
- [ ] JWT with modified payload (tampered campus field) → `401` (signature invalid)
- [ ] Rate limit: 6th auth attempt → `429`

---

## 12. PWA Tests

- [ ] `manifest.webmanifest` accessible at `/manifest.webmanifest`
- [ ] App installable on mobile Chrome (install prompt appears after engagement threshold)
- [ ] Installed app opens in standalone mode (no browser chrome)
- [ ] App icon and name display correctly on home screen
- [ ] Service worker registered and active in DevTools → Application tab

---

## 13. SEO / Meta Tests

- [ ] `ListingDetailPage.tsx` sets `og:title` with book title + price
- [ ] `og:image` set to listing's first image (or placeholder URL)
- [ ] `og:url` set to canonical listing URL
- [ ] Sharing a listing URL in WhatsApp desktop → preview card renders (note: requires prerendering in v2)

---

## 14. UI / UX Tests

### Loading States
- [ ] Listings page shows skeleton cards (not spinner) on first load
- [ ] Submit buttons go disabled + show spinner during any form submission
- [ ] Dashboard shows skeleton rows while loading

### Empty States
- [ ] No listings → empty state with CTA to add listing
- [ ] No search results → empty state with "Clear filters" CTA
- [ ] Empty dashboard → empty state with "Add listing" CTA
- [ ] Empty demand board → empty state with "Post a request" CTA

### Error States
- [ ] Form field error: red border + message below field
- [ ] API error: toast bottom-right, auto-dismisses in 4s
- [ ] 404 URL: custom 404 page with home link
- [ ] Unverified user trying to list: yellow banner "Verify your email" + resend link

---

## 15. Responsive Tests

| Page | 375px | 768px | 1440px |
|---|---|---|---|
| HomePage | [ ] | [ ] | [ ] |
| ListingsPage | [ ] | [ ] | [ ] |
| ListingDetailPage | [ ] | [ ] | [ ] |
| AddListingPage | [ ] | [ ] | [ ] |
| LoginPage | [ ] | [ ] | [ ] |
| SignupPage | [ ] | [ ] | [ ] |
| OtpVerifyPage | [ ] | [ ] | [ ] |
| ForgotPasswordPage | [ ] | [ ] | [ ] |
| DemandBoardPage | [ ] | [ ] | [ ] |
| DashboardPage | [ ] | [ ] | [ ] |
| AdminPage | [ ] | [ ] | [ ] |
| 404 Page | [ ] | [ ] | [ ] |

---

## Definition of Done

A task is done when:
1. All related test cases above pass ✓
2. Works on 375px mobile ✓
3. Loading / error / empty states all implemented ✓
4. TypeScript compiles: 0 errors ✓
5. Campus scope applied where needed ✓
6. Soft delete used where applicable ✓
7. No `console.log` in production code ✓
8. Task ticked in TASKS.md + MEMORY.md updated ✓
