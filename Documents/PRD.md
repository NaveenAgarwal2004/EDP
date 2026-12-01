# Product Requirements Document
## CampusBookExchange (V1 Baseline → V2 Ecosystem)
**Tagline:** *Beyond books. Beyond semesters.*

---

## Product Vision
**CampusBookExchange** is a campus-verified academic ecosystem for textbook exchange, academic resources, senior-junior mentorship, and university-specific guidance. Students arrive for affordable semester textbooks, stay for academic support, and may optionally subscribe to curated value-added tiers once pilot supply and willingness-to-pay are validated.

> **Evidence Rule:** All prices, targets, unit economics, and timelines below are **hypotheses** unless explicitly marked as verified. Do not represent projections as actual traction.

---

## Problem
College students (starting at **JECRC University, Jaipur**, verified via `@jecrcu.edu.in`) face recurring academic friction every semester:
- New textbooks cost ₹3,000–₹8,000/year per student, with short single-semester utilization.
- Commercial secondhand channels take steep margins; online retail adds delivery delays.
- WhatsApp groups are fragmented — no structured search, no course-code filtering, no verified campus trust, and no rental/mentorship lifecycle.
- Juniors lack reliable access to seniors' notes, syllabus strategies, and peer mentorship inside their own campus.

---

## Release Strategy & Priorities

| Release | Focus | Scope | Status |
|---|---|---|---|
| **V1 Core (Existing)** | Acquisition Engine | Auth/OTP, Buy/Sell/Rent Listings, ISBN auto-fill, Search, Demand Board, User Dashboard, Admin Panel, PWA | Implemented *(hardening in Phase 1)* |
| **V2.0 Marketplace+** | Core Stabilization & Rentals | `@jecrcu.edu.in` verification, profiles & privacy controls, UI/UX branding, bookmarks, donations, Demand matching, full atomic Rental lifecycle, confirmed exchange tracking | Phase 1–3 *(Proposed)* |
| **V2.1 Peer Learning** | Engagement & Utility | Senior-junior Mentorship Hub, Academic Resource Library (gated downloads + copyright moderation), Campus Guide, Unified Dashboard, Extended Admin | Phase 4–6, 9–10 *(Proposed)* |
| **V2.2 Campus Plus** | Membership Pilot | Plan comparison, server-side entitlements, atomic session credits, admin-granted audited pilot access (no live payments in pilot) | Phase 7 *(Proposed)* |
| **V3.0 Expansion** | Commercial & Scale | Validated payment gateway integration, optional Selective AI (with deterministic fallbacks), multi-campus UI expansion | Phase 8 / Post-Pilot *(Proposed)* |

---

## Target Users
1. **Seeker (Buyer / Renter / Mentee):** Needs the right syllabus book, notes, or senior guidance quickly from a verified campus peer.
2. **Lister (Seller / Lender / Contributor):** Senior student passing down textbooks, rentals, original notes, and campus insights.
3. **Mentor (Verified Senior Opt-In):** Verified student approved by admin to offer structured academic/career guidance sessions (distinct from `student`/`admin` role).
4. **Campus Moderator / Admin:** Approves mentors, reviews reports/copyright takedowns, resolves rental/session disputes, and oversees campus-scoped operations.

---

## Functional Scope (V1 Implemented + V2 Planned)

### 1. Authentication, Profiles & Trust (Phase 1)
- Confirmed student email suffix `@jecrcu.edu.in` (exact domain matching via env config). OTP proves inbox access, not official enrollment.
- Password hashing (bcrypt, 12 rounds), hashed 6-digit OTP (10 min expiry, 3 resends/hr), hashed password reset token (30 min expiry).
- Server-side session revocation on password reset (`passwordChangedAt`) and suspension denial (`isActive: false`, `isDeleted: true`).
- Optional backward-compatible profile fields: `school`, `course`, `semester`, `batch`, `specialization`, `skills`, `interests`, `bio`, `avatarUrl`, `mentorshipPreference`, `profileVisibility`, `showPhone`, `showEmail`.
- Privacy controls and soft-delete/anonymized account deletion with documented retention.

### 2. Marketplace V2 & Rentals (Phase 3)
- Preserve buy/sell/rent listings, ISBN lookup (Open Library + manual fallback), up to 3 Cloudinary photos, course/semester/condition filters, WhatsApp/email contact, and reporting.
- Add **donation** listings (`type: 'donate'`), user **bookmarks** (`SavedListing`), deterministic Demand Board matching, and verified-reference price comparisons.
- Full rental lifecycle: `requested → accepted → terms_agreed → handover_confirmed → active → returned → completed` (plus `rejected`, `cancelled`, `overdue`, `disputed`), with atomic concurrency controls preventing overlapping accepted rentals. Deposits/payment collection remain outside initial release.
- Track completed exchanges and savings **only after dual-party confirmation** (`ExchangeConfirmation`) — never equate contact clicks with completed exchanges.

### 3. Senior-Junior Mentorship Hub (Phase 4)
- Categories: academic guidance, technical skills, exam preparation, campus experience, career and project guidance.
- Verified students opt in (`MentorProfile`, `MentorAvailability`), require admin approval, and manage availability.
- Session states: `requested → accepted → completed` (plus `declined`, `cancelled`, `no-show`, `disputed`), with actor-specific transitions, concurrent slot protection, post-completion reviews, reporting, and free consenting-mentor pilot before paid sessions.

### 4. Academic Resource Library (Phase 5)
- Categories: original notes, study guides, authorized practice questions, programming examples, roadmaps, project resources, references, senior insights.
- Authorized PDFs/links with campus/course/semester/subject/access-level/attribution metadata.
- Server-gated downloads (protected storage or expiring URLs for restricted/premium resources), magic-byte file signature checks, and copyright report/takedown workflow. Zero pirated scans or confidential exams.

### 5. Campus Guide (Phase 6)
- Campus orientation, semester preparation, subject strategies, clubs, facilities, internship/placement prep, senior experiences, and FAQs.
- Submissions, categories, search, admin approval, bookmarks, helpfulness feedback, corrections, and clear separation between **personal student advice** and **official university policy**.

### 6. Campus Plus Membership Pilot (Phase 7)
- **Campus Free (₹0):** Ordinary marketplace listings, Demand Board, rental requests, basic resources, mentor discovery, general campus guidance.
- **Campus Plus (Illustrative ₹49/month — unvalidated hypothesis):** Limited 1-to-1 session credits, curated resources, exclusive senior insights/guides, peer-led group sessions.
- Server-side entitlements, expiry, atomic `SessionCreditLedger`, and admin-granted audited pilot access. **No real payments during pilot; never promise unlimited mentoring.**

### 7. Selective AI, Unified Dashboard & Admin (Phases 8–10)
- **Selective AI (Optional):** Photo book recognition, listing assistance, and deterministic-first demand/listing matching; provider-independent interface, PII minimization, explicit user confirmation, manual fallbacks, and zero automated moderation/trust/payment decisions.
- **Unified Dashboard:** Consolidated view for listings, demands, saved listings, rentals, mentorship sessions, saved resources, Campus Plus membership/credits, notifications, and privacy settings.
- **Admin Console:** Incremental moderation across users, marketplace, rental disputes, mentor approvals, session reports, resource copyright takedowns, Campus Guide approvals, audited pilot grants, and audit logs.

---

## Out of Scope (Current V2 Pilot)
- Live UPI / payment gateway processing (deferred until pilot validation and compliance review)
- Automated AI moderation sanctions or dispute adjudication
- Real-time in-app WebSocket chat (WhatsApp/email + in-app notifications cover coordination)
- Native iOS/Android binaries (covered by installable PWA)
