# Architecture
## CampusBookExchange

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| **Frontend** | React 18 + TypeScript + Vite | Path aliases (@/*) configured from day 1 |
| **Styling** | Tailwind CSS v3 | |
| **Server State** | TanStack Query v5 | Caching, loading/error states |
| **Forms** | React Hook Form + Zod | Type-safe validation |
| **Routing** | React Router v6 | |
| **SEO / Meta** | react-helmet-async | Dynamic OG tags on listing pages |
| **PWA** | vite-plugin-pwa | Manifest + service worker |
| **Backend** | Node.js + Express.js + TypeScript | All routes under /api/v1/ |
| **Database** | MongoDB Atlas (M0 free) | |
| **ODM** | Mongoose | |
| **Auth** | JWT + bcrypt | OTP via Nodemailer |
| **Email** | Nodemailer (Gmail SMTP) | OTP, password reset, notifications |
| **Scheduler** | node-cron | Listing expiry + reminder emails |
| **File Storage** | Cloudinary (free) | Up to 3 images per listing |
| **External API** | Open Library Books API | ISBN lookup |
| **Error Tracking** | Sentry (free tier) | Frontend + backend |
| **Logging** | Morgan | HTTP request logging |
| **Compression** | compression | gzip responses |
| **Deploy (FE)** | Vercel (free) | |
| **Deploy (BE)** | Render (free) | UptimeRobot keeps it warm |

---

## System Architecture

```
┌───────────────────────────────────────────────────────────┐
│                  Student (Browser / PWA)                  │
│         React SPA on Vercel + react-helmet-async          │
│         TanStack Query + React Router + Sentry (FE)       │
└─────────────────────────┬─────────────────────────────────┘
                          │  HTTPS (Axios)
                          ▼
┌───────────────────────────────────────────────────────────┐
│           Express.js Server on Render (/api/v1/*)         │
│                                                           │
│   compression · helmet · cors · morgan                    │
│   mongoSanitize · rateLimiter · Sentry (BE)               │
│   auth.middleware · admin.middleware                      │
│   validate.middleware (Zod) · errorHandler                │
│                                                           │
│   Routes → Controllers → Services → Models               │
└──────────────┬─────────────────────────┬──────────────────┘
               │                         │
       ┌───────┴────────┐    ┌───────────┴──────────┐
       │  MongoDB Atlas  │    │     External APIs     │
       │  (Database)     │    │                       │
       │                 │    │  Cloudinary (images)  │
       │  node-cron runs │    │  Open Library (ISBN)  │
       │  inside server  │    │  Gmail SMTP (emails)  │
       └─────────────────┘    └───────────────────────┘
```

---

## API Versioning

**All routes are under `/api/v1/`** — never `/api/resource` directly.

```ts
// server/src/index.ts
import v1Router from './routes/v1';
app.use('/api/v1', v1Router);
app.get('/api/health', (req, res) => res.json({ status: 'ok', ts: Date.now() }));
```

```ts
// server/src/routes/v1/index.ts
import authRoutes from './auth.routes';
import listingRoutes from './listing.routes';
import demandRoutes from './demand.routes';
import searchRoutes from './search.routes';
import isbnRoutes from './isbn.routes';
import uploadRoutes from './upload.routes';
import adminRoutes from './admin.routes';
import statsRoutes from './stats.routes';

router.use('/auth', authRoutes);
router.use('/listings', listingRoutes);
router.use('/demands', demandRoutes);
router.use('/search', searchRoutes);
router.use('/isbn', isbnRoutes);
router.use('/upload', uploadRoutes);
router.use('/admin', adminRoutes);
router.use('/stats', statsRoutes);
```

---

## Folder Structure

```
campus-book-exchange/
│
├── client/                              # React Frontend
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── manifest.webmanifest         # PWA manifest
│   │   └── icons/                       # PWA icons (192, 512)
│   │
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx
│   │   │   ├── Router.tsx
│   │   │   └── QueryProvider.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                      # Button, Input, Card, Badge, Modal,
│   │   │   │                            # Spinner, Select, Textarea, Avatar, Toast
│   │   │   ├── layout/                  # Navbar, Footer, PageWrapper
│   │   │   └── common/                  # SearchBar, Pagination, LoadingSkeleton,
│   │   │                                # EmptyState, ErrorMessage, ShareButton,
│   │   │                                # SocialProofCounter, MetaTags
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── components/          # LoginForm, SignupForm, OtpVerifyForm,
│   │   │   │   │                        # ForgotPasswordForm, ResetPasswordForm
│   │   │   │   ├── hooks/               # useLogin, useSignup, useVerifyOtp,
│   │   │   │   │                        # useForgotPassword, useResetPassword
│   │   │   │   ├── services/            # authApi.ts
│   │   │   │   ├── context/             # AuthContext.tsx
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   ├── listings/
│   │   │   │   ├── components/          # ListingCard, ListingForm, ListingDetail,
│   │   │   │   │                        # ContactButton, ImageUpload (multi),
│   │   │   │   │                        # ListingStatusBadge, ExpiryBadge,
│   │   │   │   │                        # CourseCodeTag, WhatsAppShareButton
│   │   │   │   ├── hooks/               # useListings, useListing, useCreateListing,
│   │   │   │   │                        # useUpdateListing, useDeleteListing,
│   │   │   │   │                        # useRenewListing
│   │   │   │   ├── services/            # listingsApi.ts
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   ├── demand/
│   │   │   │   ├── components/          # DemandCard, DemandForm, DemandBoard
│   │   │   │   ├── hooks/               # useDemands, useCreateDemand
│   │   │   │   ├── services/            # demandApi.ts
│   │   │   │   └── types.ts
│   │   │   │
│   │   │   ├── search/
│   │   │   │   ├── components/          # FilterPanel, SortDropdown, CourseFilter
│   │   │   │   ├── hooks/               # useSearch
│   │   │   │   └── services/            # searchApi.ts
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── components/          # MyListingRow, MyDemandRow, DashboardStats
│   │   │   │   └── hooks/               # useMyListings, useMyDemands
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── components/          # AdminListingsTable, AdminUsersTable,
│   │   │       │                        # AdminDemandTable, AdminReportsTable
│   │   │       └── hooks/               # useAdminData
│   │   │
│   │   ├── hooks/                       # useAuth, useDebounce, useLocalStorage,
│   │   │                                # useShare, useCopyToClipboard
│   │   ├── lib/
│   │   │   ├── axios.ts                 # Instance with base URL + auth interceptor
│   │   │   ├── analytics.ts             # GA4 (pageview + custom events)
│   │   │   └── sentry.ts                # Sentry FE init
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.tsx             # Hero + social proof + featured listings
│   │   │   ├── LoginPage.tsx
│   │   │   ├── SignupPage.tsx
│   │   │   ├── OtpVerifyPage.tsx        # Enter OTP after signup
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   ├── ResetPasswordPage.tsx    # Via token link from email
│   │   │   ├── ListingsPage.tsx
│   │   │   ├── ListingDetailPage.tsx    # Has OG meta tags
│   │   │   ├── AddListingPage.tsx
│   │   │   ├── EditListingPage.tsx
│   │   │   ├── DemandBoardPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── AdminPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   │
│   │   ├── types/
│   │   │   ├── listing.types.ts
│   │   │   ├── demand.types.ts
│   │   │   ├── user.types.ts
│   │   │   └── api.types.ts             # Pagination, ApiResponse shapes
│   │   │
│   │   └── utils/
│   │       ├── formatPrice.ts
│   │       ├── formatDate.ts
│   │       ├── formatExpiry.ts          # "Expires in 12 days"
│   │       ├── buildWhatsAppLink.ts
│   │       ├── buildEmailLink.ts
│   │       └── buildShareUrl.ts         # Canonical listing URL for sharing
│   │
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json                    # Has @/* path alias
│   └── vite.config.ts                   # Has resolve alias + vite-plugin-pwa
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts                    # MongoDB + auto-seed admin role
│   │   │   ├── cloudinary.ts
│   │   │   ├── email.ts                 # Nodemailer transporter
│   │   │   └── env.ts                   # Zod-validated env
│   │   │
│   │   ├── cron/
│   │   │   └── listingExpiry.cron.ts    # node-cron: expire + remind
│   │   │
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts       # signup, verifyOtp, login, forgotPassword,
│   │   │   │                            # resetPassword, getMe
│   │   │   ├── listing.controller.ts
│   │   │   ├── demand.controller.ts
│   │   │   ├── search.controller.ts
│   │   │   ├── isbn.controller.ts
│   │   │   ├── upload.controller.ts
│   │   │   ├── stats.controller.ts      # GET /api/v1/stats (public)
│   │   │   └── admin.controller.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── emailVerified.middleware.ts  # Check isEmailVerified before listing/contact
│   │   │   ├── admin.middleware.ts
│   │   │   ├── upload.middleware.ts
│   │   │   ├── validate.middleware.ts
│   │   │   ├── rateLimiter.ts
│   │   │   └── errorHandler.ts
│   │   │
│   │   ├── models/
│   │   │   ├── User.model.ts
│   │   │   ├── Listing.model.ts         # Has isDeleted, campus, courseCode,
│   │   │   │                            # expiresAt, images[], viewCount, contactCount
│   │   │   ├── DemandPost.model.ts
│   │   │   ├── PlatformStats.model.ts   # Singleton stats document
│   │   │   └── Report.model.ts
│   │   │
│   │   ├── routes/
│   │   │   └── v1/
│   │   │       ├── index.ts
│   │   │       ├── auth.routes.ts
│   │   │       ├── listing.routes.ts
│   │   │       ├── demand.routes.ts
│   │   │       ├── search.routes.ts
│   │   │       ├── isbn.routes.ts
│   │   │       ├── upload.routes.ts
│   │   │       ├── stats.routes.ts
│   │   │       └── admin.routes.ts
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.ts          # JWT, bcrypt, OTP gen/hash, reset token
│   │   │   ├── listing.service.ts       # CRUD + soft delete + campus scope
│   │   │   ├── demand.service.ts
│   │   │   ├── search.service.ts        # $text + $regex fallback
│   │   │   ├── openLibrary.service.ts
│   │   │   ├── cloudinary.service.ts    # Multi-image upload/delete
│   │   │   ├── email.service.ts         # OTP, reset, notification, expiry emails
│   │   │   ├── stats.service.ts         # Increment/read PlatformStats
│   │   │   └── admin.service.ts
│   │   │
│   │   ├── types/
│   │   │   └── express.d.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── apiResponse.ts
│   │   │   ├── asyncHandler.ts
│   │   │   ├── generateOtp.ts           # 6-digit OTP + hash
│   │   │   └── generateToken.ts         # Secure random token for password reset
│   │   │
│   │   └── index.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## API Endpoints (v1)

### Auth — `/api/v1/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/signup` | No | Register; sends OTP email |
| POST | `/verify-otp` | No | Verify 6-digit OTP, activates account |
| POST | `/resend-otp` | No | Resend OTP (rate limited) |
| POST | `/login` | No | Login, returns JWT |
| GET | `/me` | Yes | Current user (no passwordHash) |
| POST | `/forgot-password` | No | Send reset link to email |
| POST | `/reset-password` | No | Verify token, set new password |

### Listings — `/api/v1/listings`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Active listings (campus-scoped, paginated) |
| GET | `/mine` | Yes | Own listings (all statuses) |
| GET | `/:id` | No (contact: Yes+verified) | Single listing; contact info gated |
| POST | `/` | Yes+verified | Create listing; increments PlatformStats |
| PUT | `/:id` | Yes (owner) | Update listing |
| DELETE | `/:id` | Yes (owner) | Soft delete (`isDeleted: true`) |
| PATCH | `/:id/status` | Yes (owner) | sold/active; updates stats on sold |
| PATCH | `/:id/renew` | Yes (owner) | Reset expiresAt to now + 60 days |
| POST | `/:id/report` | Yes | File a report |

### Demand Board — `/api/v1/demands`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Open demand posts (campus-scoped) |
| POST | `/` | Yes+verified | Create demand post |
| DELETE | `/:id` | Yes (owner) | Soft delete own demand post |
| PATCH | `/:id/fulfill` | Yes (owner) | Mark as fulfilled |

### Search — `/api/v1/search`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/?q=&courseCode=&condition=&type=&sort=&page=` | No | Search + filter (campus-scoped) |

### ISBN — `/api/v1/isbn`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/:isbn` | Yes | Proxy to Open Library |

### Upload — `/api/v1/upload`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/images` | Yes+verified | Upload 1–3 images → Cloudinary URLs |

### Stats — `/api/v1/stats`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | No | Public platform stats for homepage counter |

### Admin — `/api/v1/admin`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/users` | Admin | All users |
| GET | `/listings` | Admin | All listings (incl. soft-deleted) |
| GET | `/demands` | Admin | All demand posts |
| GET | `/reports` | Admin | All reports with status |
| DELETE | `/listings/:id` | Admin | Hard delete if needed |
| PATCH | `/reports/:id/resolve` | Admin | Mark report resolved |
| PATCH | `/users/:id/toggle` | Admin | Activate/deactivate user |

### Health — `/api/health`
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | `{ status: 'ok', ts: ... }` for UptimeRobot |

---

## Pagination Standard

All list endpoints return this shape:
```ts
{
  success: true,
  message: "Listings fetched",
  data: {
    items: Listing[],
    pagination: {
      total: number,
      page: number,
      limit: number,
      pages: number,
      hasNext: boolean,
      hasPrev: boolean,
    }
  }
}
```

---

## Email Templates (Nodemailer)

| Trigger | Subject | Content |
|---|---|---|
| Signup | "Verify your CampusBookExchange account" | 6-digit OTP, 10 min expiry |
| Password reset | "Reset your password" | Secure link, 30 min expiry |
| Contact notification | "Someone is interested in your book" | Listing title, prompt to respond |
| Expiry reminder | "Your listing expires in 15 days" | Book title, renew CTA |
| Exchange completed | "Thanks for the exchange!" | Savings estimate, review CTA |

---

## Cron Jobs (node-cron)

```ts
// Runs daily at 6 AM IST
cron.schedule('0 0 1 * * *', async () => {
  // 1. Find listings where expiresAt <= now AND status = 'active' AND isDeleted = false
  //    → Set status to 'expired'
  // 2. Find listings where expiresAt <= (now + 15 days) AND status = 'active'
  //    → Send "expiring soon" email to lister
  // 3. Find demand posts where expiresAt <= now AND status = 'open'
  //    → Set status to 'expired'
}, { timezone: "Asia/Kolkata" });
```

---

## Architectural Rules

1. **API versioned:** All routes under `/api/v1/`. Never add routes outside this prefix.
2. **Routes → Controllers → Services → Models.** No skipping layers.
3. **Soft delete everywhere:** Never call `.deleteOne()` or `.findByIdAndDelete()` on user-created content. Set `isDeleted: true`, `deletedAt: new Date()`.
4. **Campus-scoped queries:** Every listing/demand query includes `{ campus: req.user.campus, isDeleted: false }` unless admin.
5. **Email verified gate:** `emailVerified.middleware.ts` applied on listing creation and contact access — unverified users cannot list or contact.
6. **Stat updates are fire-and-forget:** Call `statsService.increment(field)` without awaiting to avoid slowing down the main response.
7. **OTPs and reset tokens are hashed before storage** (bcrypt, rounds: 10). Never store raw.
8. **All images go through `cloudinary.service.ts`** — never call Cloudinary SDK directly from controllers.
9. **JWT payload:** `{ userId, role, campus }` — campus in payload enables fast campus-scoping without a DB lookup.
10. **`select('-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry')`** on all user queries returned to API.
11. **Pagination default:** `page=1`, `limit=12`.
12. **No raw `.find({})` on listings** — always include `isDeleted: false` and `campus` filter.
