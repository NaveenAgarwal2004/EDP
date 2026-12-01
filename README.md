# CampusBookExchange

A campus-verified peer-to-peer textbook exchange platform. Students list, find, and exchange textbooks within their campus community — saving money, reducing waste, and building a trusted local marketplace.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS v3 |
| Server State | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| Backend | Node.js + Express.js + TypeScript |
| Database | MongoDB Atlas |
| Auth | JWT + bcrypt + Email OTP |
| Email | Nodemailer (Gmail SMTP) |
| Images | Cloudinary |
| Deploy | Vercel (FE) + Render (BE) |

## Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account
- Cloudinary account
- Gmail App Password for Nodemailer

### Setup

```bash
# Clone
git clone <repo-url>
cd campus-book-exchange

# Server
cd server
cp .env.example .env    # Fill in your real values
npm install
npm run dev

# Client (in a new terminal)
cd client
npm install
npm run dev
```

### Environment Variables
See `.env.example` in `server/` for all required configuration.

## Project Structure

```
campus-book-exchange/
├── client/          # React + Vite frontend
├── server/          # Express.js backend
├── Documents/       # PRD, Architecture, Design specs
├── .gitignore
└── README.md
```

## License
MIT
