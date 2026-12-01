# CampusBookExchange

*Beyond books. Beyond semesters.*

A campus-verified academic ecosystem and peer-to-peer textbook marketplace. Students start with affordable textbook exchange and expand into senior-junior mentorship, authorized academic resources, and campus guidance — built incrementally on a zero-upfront-cost MERN modular monolith.

> **Branch & Status:** Active V2 upgrade on `feature/campus-v2` (preserving `main`). See [`Documents/IMPLEMENTATION_PLAN_V2.md`](Documents/IMPLEMENTATION_PLAN_V2.md) for the Phase 0 audit and phased roadmap.

## Tech Stack (Verified Package Versions)

| Layer | Technology |
|---|---|
| Frontend | React 19 (`19.3.1`) + TypeScript (`~6.0.2`) + Vite (`^8.3.0`) + `vite-plugin-pwa` |
| Styling | Tailwind CSS v3 (`^3.4.19`) + `lucide-react` |
| Server State & Forms | TanStack Query v5 (`^5.104.4`) + React Hook Form (`^7.90.0`) + Zod (`^3.25.76`) |
| Routing & SEO | React Router (`^7.18.4`) + `react-helmet-async` |
| Backend | Node.js (>= 20/22) + Express 5 (`^5.3.0`) + TypeScript (`^7.0.2`) + `tsx` |
| Database | MongoDB Atlas (M0 free tier) + Mongoose (`^9.11.2`) |
| Auth & Security | JWT + bcryptjs + Email OTP (`@jecrcu.edu.in`) + Helmet + Rate Limiting + Mongo Sanitize |
| Media & Email | Cloudinary (free tier) + Nodemailer (Gmail SMTP / swappable transport) |
| Error Tracking | Sentry (`@sentry/react`, `@sentry/node`) |
| Deploy & CI | Vercel (FE) + Render (BE) + GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) |
| Testing | Vitest + Supertest + `mongodb-memory-server` (server) · Vitest + React Testing Library + `jsdom` (client) |

## Getting Started

### Prerequisites
- Node.js >= 20 (tested on Node `v22.19.0`)
- MongoDB Atlas (or local MongoDB for development)
- Cloudinary account (for image uploads)
- Gmail App Password or compatible SMTP transport

### Setup

```bash
# Clone & checkout V2 branch
git clone https://github.com/NaveenAgarwal2004/EDP.git
cd EDP
git checkout feature/campus-v2

# Server
cd server
cp .env.example .env    # Fill in real values; never commit .env
npm ci
npm run dev             # Uses tsx watch src/index.ts

# Client (in a new terminal)
cd client
cp .env.example .env
npm ci
npm run dev
```

### Verification Commands
```bash
# Server (typecheck, build & 11 integration/security suites)
cd server && npx tsc --noEmit && npm run build && npm test

# Client (typecheck, oxlint, 11 UI/QA suites & Vite PWA production build)
cd client && npx tsc --noEmit && npm run lint && npm test && npm run build
```

> **Release & Rollback:** See [`Documents/RELEASE_RUNBOOK.md`](Documents/RELEASE_RUNBOOK.md) for production environment checklists, health checks, free-tier mitigations, and rollback steps.

## Project Structure

```
EDP/
├── client/          # React 19 + Vite + PWA frontend
├── server/          # Express 5 + Mongoose modular monolith (/api/v1)
├── Documents/       # V1/V2 specifications, ADRs, security, audit & plans
├── .env.example
├── .gitignore
└── README.md
```

## License
MIT
