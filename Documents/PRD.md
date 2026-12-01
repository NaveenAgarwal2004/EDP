# Product Requirements Document
## CampusBookExchange

---

## Product
**CampusBookExchange** — A campus-verified peer-to-peer textbook exchange platform.
Students list, find, and exchange textbooks within their campus community — saving money, reducing waste, and building a trusted local marketplace.

---

## Problem
College students (starting with JECRC University, Jaipur — built to expand) face a recurring, painful problem:
- New textbooks cost ₹3,000–₹8,000/year per student
- Used copies save 40–60% but no organized, trusted, campus-specific channel exists
- WhatsApp groups and informal trades are fragmented — no search, no trust, no structure
- Senior students have books sitting unused that juniors desperately need
- The problem repeats every semester, every year, at every campus in India

India has **4.5 crore higher-education students**. This is not a niche problem.

---

## Our Differentiation

| Feature | Us | CampusXchange | ClgKart | BookBazaar |
|---|---|---|---|---|
| Campus-verified only | ✅ (email + OTP) | ✅ | ✅ | ❌ (open) |
| Course code search | ✅ | ❌ | ❌ | ❌ |
| Demand board (request a book) | ✅ | ❌ | ❌ | ❌ |
| WhatsApp share per listing | ✅ | ❌ | ❌ | ❌ |
| Multi-campus ready | ✅ (v1 architecture) | Limited | Limited | ✅ |
| Email notifications | ✅ | ❌ | ❌ | ❌ |
| PWA (installable) | ✅ | ❌ | ❌ | ❌ |
| Built by a classmate, trusted locally | ✅ | ❌ | ❌ | ❌ |
| Listing auto-expiry (fresh feed) | ✅ | ❌ | ❌ | ❌ |
| Commission | 0% | 0% | 0% | 0% |

**Core advantage:** We are the only platform built for *one specific campus community*, verified, and with demand-side matching (not just supply listings). Trust is local.

---

## Target Users

### Primary: Seeker (Buyer / Renter)
Cost-conscious UG/PG student who needs a specific edition for an ongoing course. Wants to find it fast, verify it's the right edition, and meet someone on campus today.

### Secondary: Lister (Seller / Lender)
Senior student or graduate with 5–10 books they no longer need. Wants to recover some cost with zero hassle — just list and respond when someone pings.

### Growth Target: Department Coordinators / Librarians
Faculty or student council reps who endorse the platform for their batch — this is how we grow virally within a campus.

---

## Business Model Roadmap

### Phase 1 — Free (Months 1–3, MVP)
Zero revenue. Build trust, GMV, and listings. Every exchange completed = data point proving value.
Goal: 500 users, 1,000 listings, ₹5L in textbook value exchanged.

### Phase 2 — Featured Listings (Months 4–6)
Listers can pay ₹20–49 to pin their listing to the top for 7 days. This is the least friction monetization — only engages listers who are serious. Target: ₹5,000–₹10,000/month at 100 featured listings.

### Phase 3 — Institutional License (Month 6+)
Sell a dashboard to college administrations: student book data, savings reports, library coordination. Pilot with 2–3 Jaipur colleges at ₹2,000–₹5,000/month per campus. This is the real business.

### Phase 4 — Publisher / Distributor Partnerships
Partner with publishers (Pearson, S. Chand, etc.) to list "authorized used book" channels. Revenue share on resale GMV. This only makes sense at scale (10+ campuses).

---

## Core Features

1. **User Authentication** — Email OTP verification + campus domain check + JWT sessions
2. **Password Reset** — Forgot password → email link → reset
3. **Book Listing** — Form with ISBN auto-fill, course code tag, condition, type, price, up to 3 photos
4. **Demand Board** — Post "I'm looking for X book for Y course" — shows demand to listers
5. **Search & Browse** — Text search by title/author/ISBN/course code; filters; sort
6. **Listing Detail** — Full info + WhatsApp/email contact + share button + OG meta preview
7. **Email Notifications** — Lister gets email when someone views contact info for their listing
8. **Dashboard** — Manage own listings and demand requests; stats
9. **Social Proof Counter** — Live stats on homepage: students, books, value exchanged
10. **Admin Panel** — Manage users/listings/reports; manually verify edge cases
11. **PWA** — Installable on phone home screen

---

## MVP (Must-Have for Launch)

### Authentication & Trust
- [ ] Signup: campus email domain check + OTP email verification (6-digit, expires 10 min)
- [ ] Login: email + password → JWT
- [ ] Forgot password → email reset link (expires 30 min)
- [ ] Protected routes (dashboard, listing contact, demand post)
- [ ] Campus field on user profile (single campus for now: "JECRC University")

### Listings
- [ ] Create listing: title, author, ISBN, edition, **course code + semester**, condition, type, price, location, up to 3 photos
- [ ] ISBN → auto-fill title/author/cover via Open Library API
- [ ] Upload up to 3 photos (Cloudinary)
- [ ] Auto-expire listings after **60 days** (cron job); email reminder at day 45
- [ ] View all active listings — paginated, filtered by campus
- [ ] Listing detail with full info + contact (gated to logged-in users)
- [ ] Owner can edit, mark sold, renew (reset 60-day clock), delete (soft delete)
- [ ] **WhatsApp share button** on listing cards and detail page
- [ ] **OG meta tags** on listing detail page (og:title, og:image, og:description) for WhatsApp preview

### Demand Board
- [ ] Student posts "I need: [book title / course code / semester]" (simple form)
- [ ] Demand posts visible to all campus users
- [ ] Lister can click "I have this" on a demand post → opens WhatsApp to demander
- [ ] Demand posts auto-expire after 30 days

### Email Notifications
- [ ] OTP email on signup
- [ ] Password reset email
- [ ] "Someone is interested in your listing [title]" — email to lister when contact info is viewed
- [ ] "Your listing expires in 15 days" — renewal reminder email

### Dashboard
- [ ] My Listings: title, status badge, views count, contacts count, expiry date, actions
- [ ] My Demand Posts: with "someone responded" indicator
- [ ] Simple stats: books listed, books exchanged (self-reported), estimated savings

### Social Proof (Homepage)
- [ ] Live counters: "X students joined · Y books listed · ₹Z worth of books exchanged"
- [ ] Counter data stored in a `PlatformStats` document in MongoDB, updated on key events

### Admin
- [ ] View/search/filter all users and listings
- [ ] Force-remove any listing or demand post
- [ ] View all reports, resolve them
- [ ] Manually toggle user verification if OTP fails

---

## Data Model (High Level)

### User
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `email` | String | Unique; campus domain validated |
| `passwordHash` | String | bcrypt |
| `phone` | String | Optional; visible only on listing detail to auth users |
| `campus` | String | e.g. "JECRC University" — **required from day 1** |
| `section` | String | Department/batch |
| `role` | Enum | `student` / `admin` |
| `isEmailVerified` | Boolean | Must be true to list or contact |
| `emailVerifyOtp` | String | Hashed OTP (cleared after use) |
| `emailVerifyOtpExpiry` | Date | |
| `passwordResetToken` | String | Hashed token |
| `passwordResetExpiry` | Date | |
| `referredBy` | ObjectId → User | Optional; who invited them |
| `isActive` | Boolean | Admin can deactivate |

### Listing
| Field | Type | Notes |
|---|---|---|
| `lister` | ObjectId → User | |
| `campus` | String | Copied from lister.campus — **indexed** |
| `title` | String | Required |
| `author` | String | Required |
| `isbn` | String | Optional |
| `edition` | String | |
| `courseCode` | String | e.g. "CS301" — for course-based search |
| `semester` | String | e.g. "3rd Semester" |
| `condition` | Enum | `New` / `Good` / `Acceptable` |
| `type` | Enum | `sell` / `rent` |
| `price` | Number | ₹ |
| `location` | String | e.g. "Library Block" |
| `images` | String[] | Up to 3 Cloudinary URLs |
| `status` | Enum | `active` / `booked` / `sold` / `expired` |
| `viewCount` | Number | Times listing detail was viewed |
| `contactCount` | Number | Times contact info was accessed |
| `expiresAt` | Date | postedDate + 60 days |
| `isDeleted` | Boolean | Soft delete — never hard delete |
| `isFeatured` | Boolean | Phase 2 monetization flag |
| `postedDate` | Date | Auto |

### DemandPost
| Field | Type | Notes |
|---|---|---|
| `requester` | ObjectId → User | |
| `campus` | String | |
| `bookTitle` | String | What they need |
| `courseCode` | String | Optional |
| `semester` | String | Optional |
| `maxBudget` | Number | ₹ — what they're willing to pay |
| `status` | Enum | `open` / `fulfilled` |
| `isDeleted` | Boolean | |
| `expiresAt` | Date | 30 days from creation |

### PlatformStats (singleton document)
| Field | Type | Notes |
|---|---|---|
| `totalUsers` | Number | Increment on signup |
| `totalListings` | Number | Increment on listing create |
| `totalExchanges` | Number | Increment when lister marks sold |
| `estimatedSavings` | Number | ₹ — calculated from avg savings % |

### Report
| Field | Type | Notes |
|---|---|---|
| `reporter` | ObjectId → User | |
| `targetType` | Enum | `listing` / `demand` / `user` |
| `targetId` | ObjectId | |
| `reason` | String | |
| `status` | Enum | `pending` / `resolved` |

---

## Out of Scope (Current Phase)
- In-app real-time chat
- Integrated UPI/payment processing
- Native mobile app (iOS/Android) — PWA covers this for now
- AI price suggestions
- Ratings & reviews (Phase 2)
- Automated content moderation (Phase 2)
- Referral rewards with real money (Phase 2)
- Multi-campus within a single deployment (Phase 2 — architecture ready, UI not)
- Semantic / vector search

---

## Success Metrics

### Month 1 (JECRC pilot)
- 100 registered + verified students
- 50 active listings
- 20 demand posts
- 15 completed exchanges (lister marks sold)
- Share rate: at least 30% of listing views come from a shared WhatsApp link

### Month 3
- 300 users, 200 listings, 100 exchanges
- ₹1L+ in estimated savings generated
- NPS survey: ≥ 40 score from post-exchange survey

### Month 6 (2nd campus)
- Expand to 1 more Jaipur campus
- 1,000 total users
- First ₹5,000 revenue from featured listings

### What We Track From Day 1
- Listing creation rate (daily)
- Listing match rate: % of active listings that receive a contact
- Match-to-exchange conversion: % of contacts that complete (self-reported)
- Share count per listing (WhatsApp link clicks via GA event)
- Email notification click-through rate (did the lister respond?)
- Demand post fulfillment rate
- User retention: % of month-1 users active in month-2

---

## Non-Functional Requirements
- Mobile-first: optimized for 375px; installable as PWA
- Page load < 2s on 4G
- Listing detail pages indexed by search engines (SSR meta tags)
- JWT validated server-side on every protected request
- Soft delete on all content — nothing permanently lost
- Multi-campus ready: all listings and queries scoped by `campus` field
