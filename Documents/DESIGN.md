# Design System
## CampusBookExchange

---

## Style Direction

| Property | Value |
|---|---|
| **Tone** | Trustworthy, local, student-friendly — not corporate |
| **Mood** | Clean + purposeful; every element earns its place |
| **Approach** | Mobile-first, PWA-ready, accessibility baseline |
| **Feel** | Like a tool made by a student who actually uses it |

---

## Typography

**Font:** `Inter` (Google Fonts)

```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

```ts
// tailwind.config.ts
fontFamily: { sans: ['Inter', 'sans-serif'] }
```

| Role | Weight | Desktop | Mobile |
|---|---|---|---|
| Hero / Brand | 700 | 36–40px | 28px |
| H1 Page heading | 700 | 24px | 20px |
| H2 Section | 600 | 20px | 18px |
| H3 Card heading | 600 | 16px | 15px |
| Body | 400 | 15px | 14px |
| Label / Meta | 500 | 12px | 12px |
| Button | 600 | 14px | 14px |

---

## Color Palette

```css
/* Primary */
--color-primary:        #4F46E5;   /* indigo-600 — CTAs, links, active nav */
--color-primary-hover:  #4338CA;   /* indigo-700 */
--color-primary-light:  #EEF2FF;   /* indigo-50  — tag bg, light highlight */
--color-primary-ring:   #6366F1;   /* indigo-500 — focus ring */

/* Surfaces */
--color-bg:             #F8FAFC;   /* slate-50   — page background */
--color-surface:        #FFFFFF;   /* white      — cards, modals, inputs */
--color-surface-hover:  #F1F5F9;   /* slate-100  — hover state */

/* Borders */
--color-border:         #E2E8F0;   /* slate-200  — card borders, dividers */
--color-border-input:   #CBD5E1;   /* slate-300  — input borders */

/* Text */
--color-text:           #0F172A;   /* slate-900  — primary text */
--color-text-muted:     #64748B;   /* slate-500  — meta, secondary info */
--color-text-faint:     #94A3B8;   /* slate-400  — placeholder, disabled */

/* Semantic */
--color-success:        #22C55E;   /* green-500  */
--color-success-bg:     #F0FDF4;   /* green-50   */
--color-warning:        #F59E0B;   /* amber-500  */
--color-warning-bg:     #FFFBEB;   /* amber-50   */
--color-danger:         #EF4444;   /* red-500    */
--color-danger-bg:      #FEF2F2;   /* red-50     */
--color-info:           #0EA5E9;   /* sky-500    */
--color-info-bg:        #F0F9FF;   /* sky-50     */
```

---

## Badge System

### Status Badges (Listing)
| Status | Classes |
|---|---|
| Active | `bg-green-100 text-green-700 border border-green-200` |
| Booked | `bg-amber-100 text-amber-700 border border-amber-200` |
| Sold | `bg-red-100 text-red-700 border border-red-200` |
| Expired | `bg-slate-100 text-slate-500 border border-slate-200` |

### Type Badges
| Type | Classes |
|---|---|
| For Sale | `bg-indigo-100 text-indigo-700` |
| For Rent | `bg-sky-100 text-sky-700` |

### Condition Badges
| Condition | Classes |
|---|---|
| New | `bg-blue-50 text-blue-700` |
| Good | `bg-indigo-50 text-indigo-600` |
| Acceptable | `bg-orange-100 text-orange-700` |

### Expiry Badge (Dashboard only)
```
> 15 days remaining  → text-slate-500 (neutral)
7–15 days            → text-amber-600 "Expires in X days ⚠"
< 7 days             → text-red-500 font-medium "Expires in X days — Renew"
```

### Course Code Tag
```
bg-indigo-50 text-indigo-700 text-xs font-mono px-2 py-0.5 rounded
```
Example: `CS301 · 3rd Sem`

---

## Component Specs

### Listing Card
```
bg-white border border-slate-200 rounded-xl p-0 overflow-hidden
shadow-sm hover:shadow-md transition-shadow duration-200
cursor-pointer
```
**Layout (vertical card):**
```
[Cover image — 4:3 aspect ratio, w-full object-cover]
  → Placeholder if no image: bg-indigo-50 + BookOpen icon centered
[Content padding: p-4]
  [Course code tag (if exists)]
  [Title — font-semibold text-slate-900 truncate]
  [Author — text-sm text-slate-500 truncate]
  [Row: Price (font-bold indigo) | Type badge | Condition badge]
  [Row: Location pin icon + text-xs text-slate-400]
```

### Demand Card (Demand Board)
```
bg-white border border-amber-200 rounded-xl p-4
shadow-sm
Left accent: border-l-4 border-amber-400
```
**Layout:**
```
[Row: "Looking for" label (amber-600 font-medium) + expiry chip]
[Book title — font-semibold text-slate-900]
[Course code tag (if exists)]
[Row: Budget chip (green) | Semester chip]
[Action: "I have this book →" button (opens WhatsApp)]
```

### Social Proof Counter (Homepage)
```
bg-indigo-600 rounded-2xl p-6 sm:p-8
grid grid-cols-3 gap-4 text-white text-center
```
Each stat:
```
[Number — text-3xl font-bold tabular-nums]
[Label  — text-sm text-indigo-200 mt-1]
```
Example: `847 Students · 2,341 Books · ₹3.2L Saved`
Numbers animate up from 0 on first viewport entry (`IntersectionObserver`).

### WhatsApp Share Button
```
bg-[#25D366] hover:bg-[#1da851]
text-white font-semibold text-sm
px-4 py-2.5 rounded-lg
flex items-center gap-2
transition-colors duration-150
```
Icon: `<WhatsappIcon />` (custom SVG or from `lucide-react` if available, else use `Share2`)
Text: "Share on WhatsApp"

### Primary Button
```
bg-indigo-600 text-white font-semibold text-sm
px-4 py-2.5 rounded-lg
hover:bg-indigo-700 active:bg-indigo-800
transition-colors duration-150
disabled:opacity-50 disabled:cursor-not-allowed
focus-visible:outline-none focus-visible:ring-2
focus-visible:ring-indigo-500 focus-visible:ring-offset-2
```

### Secondary Button
```
bg-white text-slate-700 font-semibold text-sm
border border-slate-300 rounded-lg
px-4 py-2.5
hover:bg-slate-50
```

### Danger Button
```
bg-red-50 text-red-600 font-semibold text-sm
border border-red-200 rounded-lg px-4 py-2.5
hover:bg-red-100
```

### Renew Button (Dashboard — amber)
```
bg-amber-50 text-amber-700 font-semibold text-sm
border border-amber-200 rounded-lg px-3 py-1.5 text-xs
hover:bg-amber-100
```

### Input Fields
```
w-full bg-white border border-slate-300 rounded-lg
px-3 py-2.5 text-sm text-slate-900
placeholder:text-slate-400
focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
disabled:bg-slate-50 disabled:text-slate-400
aria-invalid:border-red-400 aria-invalid:ring-1 aria-invalid:ring-red-300
```

### OTP Input (Verify Email Page)
```
6 individual single-digit inputs
w-12 h-14 text-center text-xl font-bold
border-2 border-slate-300 rounded-lg
focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200
Auto-advance to next input on entry
Paste-to-fill all 6 in one paste action
```

### Navbar
```
bg-white border-b border-slate-200 h-14
sticky top-0 z-50
px-4 sm:px-6 container mx-auto max-w-6xl
```
Mobile: Logo left + hamburger right → slide-out drawer (full height, from right)
Desktop: Logo | Browse | Demand Board | [Login/Signup] or [Dashboard avatar + Logout]

### Toast Notifications
```
Position: fixed bottom-4 right-4 (mobile: bottom-4 left-4 right-4)
bg-white border border-slate-200 rounded-xl shadow-lg
px-4 py-3
flex items-center gap-3
Auto-dismiss: 4 seconds
Types: success (green left border), error (red), info (indigo)
```

---

## Page Layout

```
┌─────────────────────────────────────┐
│      Navbar (sticky h-14)           │
├─────────────────────────────────────┤
│  Optional: breadcrumb / page title  │
├─────────────────────────────────────┤
│                                     │
│  max-w-6xl mx-auto px-4 sm:px-6    │
│  py-6 sm:py-8                       │
│                                     │
└─────────────────────────────────────┘
│      Footer (minimal, link-light)   │
└─────────────────────────────────────┘
```

**Listing Grid:**
```
grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5
```

**Demand Board Grid:**
```
grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4
```

---

## UX Requirements

### Loading States
| Context | Loading UI |
|---|---|
| Listings page | 8 skeleton cards (same height as real cards) |
| Listing detail | Skeleton: image block + text lines |
| Dashboard rows | 5 skeleton rows |
| Buttons (form submit) | Spinner icon + "Submitting…" text, disabled |
| Stats counter | Pulsing placeholder numbers |
| OTP input | Spinner in the first box while resending |

### Empty States (each needs icon + heading + sub-text + optional CTA)
| Context | Icon | Heading | CTA |
|---|---|---|---|
| No listings on campus | `BookOpen` | "No books listed yet" | "Be the first to list" |
| No search results | `SearchX` | "No books match your search" | "Clear filters" |
| Empty dashboard | `BookMarked` | "You haven't listed any books yet" | "Add listing" |
| Empty demand board | `HandHelping` | "No one has posted a request yet" | "Post a request" |
| No demand posts for user | `Bell` | "You haven't posted any requests" | "Post a request" |

### Error States
- **Field validation:** Red border + `text-red-500 text-xs` below field. Never toast for form errors.
- **API error:** Toast (bottom-right, 4s auto-dismiss).
- **Auth error:** Alert box at top of form.
- **404:** Full custom page with "Go Home" button.
- **Unverified email trying to list:** Inline yellow banner: "Verify your email to list books. [Resend OTP →]"

### Placeholder Image
When a listing has no cover photo:
```
bg-gradient-to-br from-indigo-50 to-slate-100
rounded-t-xl w-full aspect-[4/3]
flex items-center justify-center
```
Center: `<BookOpen size={48} className="text-indigo-300" />`

### Responsive Breakpoints
| Viewport | Notes |
|---|---|
| 375px | 1-col grid, hamburger nav, full-width buttons, stacked forms |
| 640px | 2-col grid, relaxed padding |
| 768px | 2-col grid + side filter panel on listings page |
| 1024px | 3-col grid, full desktop nav |
| 1280px | 4-col grid |

### PWA Install Banner
Shown once per session, 30 seconds after first visit on mobile:
```
bg-white border border-slate-200 rounded-2xl shadow-lg
fixed bottom-16 left-4 right-4 p-4
flex items-center gap-3
[App icon 40px] [Text: "Add CampusBookExchange to home screen"] [Add →] [× Dismiss]
```
Hide permanently if dismissed (localStorage flag).

### Accessibility Baseline
- All `<img>` have descriptive `alt` text (or `alt=""` for decorative)
- All form `<input>` have explicit `<label for="...">`
- `focus-visible` rings on all interactive elements
- Color is never the sole differentiator (badges have both color + text)
- Minimum touch target: 44×44px
- `aria-invalid="true"` + `aria-describedby` on errored fields
- OTP input announces auto-advance to screen readers

### Interaction Patterns
- ISBN input: debounce 500ms → toast "Book info found ✓" or silent fail
- Course code: auto-uppercase as user types (e.g. `cs301` → `CS301`)
- Image upload: show thumbnail grid immediately on selection (before upload)
- "Mark as Sold" → confirmation: "Mark this book as sold? It will be removed from the active feed."
- "Delete" → confirmation modal before soft-delete
- "Renew" → inline confirmation: "Reset expiry to 60 days from today?"
- Share button → copy URL + open WhatsApp (two separate actions)
