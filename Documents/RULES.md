# Development Rules
## CampusBookExchange V2

---

## General
- All code in **TypeScript** with `"strict": true` on both `server/tsconfig.json` and `client/tsconfig.app.json`.
- **Never use `any`.** Define explicit interfaces in `types/` or feature `types.ts`.
- Keep functions focused and modular (target ≤ 40 lines); extract shared helpers instead of duplicating logic.
- Remove `console.log` before committing (use `morgan` for HTTP logs and structured `console.info`/`console.error` only in startup/cron/error paths).
- **No fabricated data or mock success buttons:** Never hardcode fallback traction counters or fake actions.

---

## Frontend Rules
- **Path Aliases:** Always use `@/` imports, never deep relative paths like `../../../`.
- **Data Fetching:** Use **TanStack Query v5** hooks in `src/features/<feature>/hooks/` for all server state (avoid `useEffect` + `useState` for API calls).
- **HTTP Client:** Use `src/lib/axios.ts` only; feature API calls live in `src/features/<feature>/services/*Api.ts`.
- **Forms:** React Hook Form + Zod resolver (`@hookform/resolvers/zod`), schema alongside feature.
- **UX Baseline:** Every async view must handle loading (`LoadingSkeleton` / `Spinner`), error (`ErrorMessage` / `Toast`), and empty (`EmptyState`) states, and work cleanly at `375px`, `768px`, and `1440px`.
- **SEO / Meta:** Use shared `<MetaTags />` (`react-helmet-async`); never mutate `document.title` directly.
- **Linting:** `npm run lint` (`oxlint`) must exit with 0 errors and zero new warnings.

---

## Backend Rules
- **Strict Layering:** `Routes → Controllers → Services → Models`. Never query Mongoose models inside controllers or routes.
- **Validation:** Validate all mutating payloads with Zod `validate()` middleware and verify `mongoose.Types.ObjectId.isValid(id)` before DB lookups.
- **API Envelope:** All endpoints under `/api/v1/` (except `/api/health`) return `apiResponse(success, message, data)` and forward errors via `asyncHandler` + `ApiError`.
- **Campus & Ownership Scope:** Enforce `campus` from verified `req.user.campus` (never `?campus=` overrides for authenticated users) and enforce ownership/actor rules in the **service layer**.
- **Soft Delete & Privacy:** Soft-delete user content and accounts; explicitly exclude sensitive fields on all user queries.
- **External Adapters:** Email (`integrations/email`), media/files (`integrations/storage` / `cloudinary.service`), and optional AI (`integrations/ai`) must sit behind adapter services with deterministic fallbacks.
- **Atomic State Transitions:** Use atomic conditional updates for rentals, mentorship slots, and credit deductions.

---

## Database Rules
- Define explicit TypeScript interfaces and `{ timestamps: true }` on every Mongoose schema.
- Index every campus, status, participant, expiry, and search query path.
- Use backward-compatible schema defaults for all V2 field additions so existing V1 documents remain valid without destructive migrations.

---

## Git & Milestone Protocol
- Work strictly on `feature/campus-v2` (branched from `main`). **Never commit directly to `main` or auto-merge.**
- Commit format: `type(scope): description` (e.g., `feat(auth): enforce jecrcu.edu.in domain and session revocation`).
- **Execution Protocol per Milestone:**
  1. Inspect affected files & dependencies
  2. Define acceptance criteria
  3. Implement FE + BE + DB + Validation + Authorization + Moderation
  4. Run `npm run build`, `npx tsc --noEmit`, `npm run lint`, and real automated tests (`npm test`)
  5. Update `TASKS.md` and `MEMORY.md` with actual commands/results — never tick incomplete or untested tasks
  6. Commit verified milestone
