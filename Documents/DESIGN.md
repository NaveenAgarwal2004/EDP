# Design System
## CampusBookExchange V2
**Tagline:** *Beyond books. Beyond semesters.*

---

## Style Direction

| Property | Value |
|---|---|
| **Tone** | Trustworthy, student-built, academic-first — never cluttered or corporate |
| **Mood** | Clean + purposeful; every module earns its place |
| **Approach** | Mobile-first (375px baseline), PWA-ready, keyboard accessible |
| **Brand** | `Inter` font, Indigo `#4F46E5` primary, Slate `#F8FAFC` page background |

---

## Typography & Color Tokens
- **Font:** `Inter` (`400`, `500`, `600`, `700`, `800`) via Google Fonts in `client/index.html` and `tailwind.config.ts`
- **Primary:** `#4F46E5` (`indigo-600`), hover `#4338CA` (`indigo-700`), soft highlight `#EEF2FF` (`indigo-50`)
- **Surfaces:** `#F8FAFC` background, `#FFFFFF` cards/modals, `#E2E8F0` borders
- **Text:** `#0F172A` (`slate-900`), `#64748B` (`slate-500`), `#94A3B8` (`slate-400`)
- **Semantic:** Success `#22C55E`, Warning `#F59E0B`, Danger `#EF4444`, Info `#0EA5E9`, WhatsApp `#25D366`

---

## Navigation & Homepage Architecture (V2)

### Navbar (`client/src/components/layout/Navbar.tsx`)
- **Brand:** `CampusBookExchange` (`CampusBooks` compact mark) + active campus pill + tagline in footer/hero.
- **Primary Links (Phase 2):**
  - **Marketplace** (`/listings`) — Active
  - **Demand Board** (`/demands`) — Active
  - **Mentorship** (`/mentors` or clearly labelled *Coming Soon* badge until Phase 4 ships)
  - **Resources** (`/resources` or clearly labelled *Coming Soon* badge until Phase 5 ships)
  - **Campus Guide** (`/campus-guide` or clearly labelled *Coming Soon* badge until Phase 6 ships)
  - **Campus Plus** (`/campus-plus` or clearly labelled *Coming Soon* badge until Phase 7 ships)
- **Rule:** Never link to a broken or fake screen. Unshipped modules must show an explicit *Coming Soon* badge or preview notice until their full stack is implemented and tested.

### Homepage (`client/src/pages/HomePage.tsx`)
1. Hero with tagline *"Beyond books. Beyond semesters."*, campus verification badge (`@jecrcu.edu.in`), quick search bar, and CTAs.
2. **Real** `SocialProofCounter` — displays live MongoDB `PlatformStats` values (no hardcoded fallback numbers or artificial minimum floors).
3. Recently Listed Textbooks (`ListingCard` grid).
4. How It Works (3 steps) & Ecosystem Modules Overview (Marketplace, Demand Board, Mentorship, Resources, Campus Guide, Campus Plus).
5. Demand Board Teaser + Campus Safety Banner.

---

## Component & Badge Standards
- **UI Primitives (`src/components/ui/`):** `Button`, `Input`, `Textarea`, `Select`, `Card`, `Badge`, `Modal`, `Spinner`, `Toast`.
- **Common Composites (`src/components/common/`):** `Pagination`, `EmptyState`, `ErrorMessage`, `LoadingSkeleton`, `MetaTags`, `ProtectedRoute`, `PwaInstallPrompt`, `ShareButton`, `SocialProofCounter`.
- **Listing Badges:**
  - Status (`ListingStatusBadge`): `active` (green), `booked` (amber), `sold` (red), `expired` (slate)
  - Type: `sell` (indigo), `rent` (sky), `donate` (emerald — Phase 3)
  - Condition: `New` (blue), `Good` (indigo), `Acceptable` (orange)
- **V2 Module Badges:**
  - Campus Guide: explicit **Student Advice** vs **Official University Policy** badge (Phase 6)
  - Mentorship / Rental States: color + text label on all status chips (never color alone)

---

## UX, PWA & Accessibility Rules
- **Loading / Error / Empty States:** Every list/detail page uses `LoadingSkeleton`, `ErrorMessage` (with retry where applicable), and `EmptyState` (icon + heading + CTA).
- **PWA Assets:** `client/public/manifest.webmanifest` and `client/vite.config.ts` must point to existing PNG icons (`/icons/icon-192x192.png`, `/icons/icon-512x512.png`).
- **Responsive Viewports:** Verified at `375px`, `768px`, and `1440px` with minimum `44×44px` touch targets and `focus-visible` outlines.
- **Form Errors:** Field-level red border + inline `text-red-600 text-xs`; auth/server banners at top of form; API action errors via `Toast` or `ErrorMessage`.
