# Development Rules
## CampusBookExchange

---

## General

- All code written in **TypeScript** with `"strict": true`.
- Never use `any` type. Define explicit interfaces in `types/`.
- Keep functions under 40 lines. Extract if longer.
- Do not duplicate logic — extract to shared utils or services.
- Do not modify unrelated files while working on a task.
- Prefer `const` over `let`. Never use `var`.
- Remove all `console.log` before committing (use `morgan` for HTTP logging on server).
- No commented-out code in committed files.

---

## Before Coding Any Feature

1. Read `PRD.md` — is this feature in scope?
2. Read `ARCHITECTURE.md` — which layer and which folder?
3. Read `DESIGN.md` — correct component spec and visual style?
4. Check if a similar component/hook/service already exists — **reuse first**.
5. For non-trivial architecture decisions → add an ADR to `DECISIONS.md` before coding.
6. Update `MEMORY.md` to show current task before starting.

---

## Frontend

### Structure Rules
- Pages (`/pages/`) compose features. No business logic inside page files.
- Feature logic (hooks, services, local types) lives inside `src/features/<feature>/`.
- Reusable UI (Button, Input, Card) lives in `src/components/ui/`.
- Common composite components (SearchBar, EmptyState, Pagination) → `src/components/common/`.
- **Import using `@/` path aliases, never relative paths like `../../../../`.**

### Data Fetching Rules
- No raw `fetch()` or `axios` calls in components — all API calls through `src/features/<feature>/services/*.ts`.
- **TanStack Query for all server state** — no `useEffect` + `useState` for data.
- Axios instance from `src/lib/axios.ts` only (has base URL + auth header interceptor).
- **On 401 response:** Axios interceptor clears localStorage and redirects to `/login`. Never handle 401 manually per-component.

### Form Rules
- All forms use **React Hook Form** with **Zod** resolver.
- Validation schema defined alongside the form component in the same feature folder.
- Never validate with `if/else` — Zod handles all validation.
- Show field-level errors below each input, not in a banner (except auth errors).

### UX Rules (mandatory for every feature)
- Every list-type component handles: loading (skeleton), error (toast/message), empty state.
- Loading state: skeleton components that match the real layout, not a spinner blob.
- All buttons show a loading spinner and go `disabled` during async operations.
- Every interactive element works on 375px viewport.
- Use `lucide-react` for all icons.

### SEO / Meta Rules
- Wrap `App.tsx` with `<HelmetProvider>`.
- Every page sets at minimum: `<title>` and `meta description`.
- `ListingDetailPage.tsx` must set full OG tags (og:title, og:description, og:image, og:url).
- Never use `document.title =` directly — always use `<Helmet>`.

### Naming Conventions
- Components: `PascalCase.tsx`
- Hooks: `useCamelCase.ts`
- API service files: `camelCaseApi.ts`
- Types/Interfaces: PascalCase with suffix: `ListingType`, `UserType`, `ApiResponse<T>`
- Utils: `camelCase.ts`
- Barrel export: each feature folder has `index.ts`

### Path Aliases (configured in tsconfig.json + vite.config.ts)
```ts
// Always import like this:
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/hooks/useAuth';

// Never like this:
import { Button } from '../../../components/ui/Button';
```

---

## Backend

### Layer Rules (strict)
- **Routes** → attach middleware, call controllers, nothing else.
- **Controllers** → handle `req`/`res`, call services, return `apiResponse()`.
- **Services** → business logic only. No `req`, no `res`, no HTTP concepts.
- **Models** → schema + pre-save hooks + schema-level validators.

### API Rules
- **All routes under `/api/v1/`** — never add routes at `/api/resource` directly.
- Always return `apiResponse(success, message, data)` — never `res.json({ ... })` inline.
- All async route handlers wrapped with `asyncHandler(fn)`.
- Throw `new ApiError(statusCode, message)` from services — `errorHandler` catches all.

### Query Rules (critical)
- **Never use `Listing.find({})` or `Listing.find({ status: 'active' })` without campus scope.**
  Always: `Listing.find({ campus: req.user.campus, isDeleted: false, ... })`
- **Never hard-delete user content.** Use `{ isDeleted: true, deletedAt: new Date() }`.
- Use `.lean()` for read-only queries that don't need Mongoose methods.
- Use `.select(...)` to exclude sensitive fields before returning.
- Populate only needed fields: `.populate('lister', 'name phone email')`.

### Stat Updates
- Call `statsService.increment(field)` without `await` — fire-and-forget.
- Never let a stats failure block the main operation.

### Security Rules in Code
- OTPs and reset tokens: **always hash before storing** (bcrypt, rounds: 10).
- JWT payload: `{ userId, role, campus }` only — no email, no phone.
- `select('-passwordHash -emailVerifyOtp -emailVerifyOtpExpiry -passwordResetToken -passwordResetExpiry')` on every user query returned to API.
- Ownership checks happen in **service layer**, not middleware.
- Email-verified gate (`emailVerified.middleware.ts`) applied on: create listing, access contact info, create demand post.

---

## Database

- All schemas in `server/src/models/` with explicit TypeScript interfaces.
- Use `{ timestamps: true }` on all schemas.
- **Indexes to create:**
  - User: `email` (unique), `campus`
  - Listing: `campus` + `status` + `isDeleted` (compound), `lister`, `isbn`, `courseCode`, text index on `{ title, author, isbn, courseCode }`
  - DemandPost: `campus` + `status` + `isDeleted` (compound)
  - Listing: `expiresAt` (for cron query efficiency)

---

## Cron Job Rules

- Cron job registered **once** in `index.ts`, not re-registered on hot reload in development.
- Guard with `if (process.env.NODE_ENV === 'production' || process.env.ENABLE_CRON === 'true')`.
- Log cron job start and result count (expired listings, emails sent) using `console.info` (acceptable in cron context, not in request handlers).
- Never throw from inside a cron job — catch all errors and log them.

---

## Email Rules

- All email sending through `email.service.ts` — never call Nodemailer transporter directly from controllers.
- Email sending is always **fire-and-forget** for non-critical notifications (contact notification, expiry reminder). Await only for OTP and password reset where the user is waiting.
- Never block the HTTP response on email sending for non-critical notifications.
- Email templates are plain text strings in `email.service.ts` for now. No template engine needed at MVP.

---

## Environment & Secrets

- All secrets in `.env` (git-ignored). `.env.example` committed with placeholder values.
- `config/env.ts` validates all env vars at startup — server crashes fast if missing.
- `VITE_` prefix for client-side vars only. Never put `JWT_SECRET`, `CLOUDINARY_API_SECRET`, etc. in `VITE_` vars.
- Never log env variable values.

---

## Git Workflow

- Branch format: `feature/<name>`, `fix/<name>`, `chore/<name>`
- Commit format: `type(scope): description`
  - `feat(auth): add OTP email verification`
  - `feat(demand): add demand board model and routes`
  - `fix(listings): correct campus filter missing on search`
  - `chore(deps): upgrade mongoose to 8.x`
- One logical change per commit.
- No direct commits to `main`.

---

## Task Completion Checklist

Before marking any task done:
- [ ] TypeScript compiles: `tsc --noEmit` with 0 errors
- [ ] ESLint: 0 warnings
- [ ] Works on 375px mobile viewport
- [ ] Loading state implemented
- [ ] Error state implemented
- [ ] Empty state implemented (if applicable)
- [ ] Campus scope applied (if listing/demand query)
- [ ] Soft delete used (if delete operation)
- [ ] No `console.log` in production code
- [ ] No hardcoded secrets, URLs, or campus names
- [ ] `TASKS.md` ticked + `MEMORY.md` updated
