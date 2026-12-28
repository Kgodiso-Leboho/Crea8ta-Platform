# Cre8ta.

South Africa's creator-brand collaboration platform featuring a React + TypeScript frontend (Vercel), a hardened Express + Prisma + PostgreSQL API (`backend/` on Render), ZAR payout workflows, analytics, and Gemini-powered AI Creator Studio.

## Repository Structure

- `src/`: React 19, TypeScript, Vite, and Tailwind CSS v4 frontend deployed to Vercel.
- `backend/`: Standalone Express, Prisma, and PostgreSQL API deployed to Render.
- `server.ts` & `server/`: Local development server on port `3000` so frontend preview and `/api/*` endpoints work out of the box without a database.

## Frontend Deployment (Vercel)

- **Root Directory**: `.` (repository root)
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### Vercel Environment Variables

| Variable | Required | Value |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Your Render API URL ending in `/api` (for example `https://your-service.onrender.com/api`) |

## Backend Deployment (Render)

- **Root Directory**: `backend`
- **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start Command**: `npm start`
- **Health Check Path**: `/health`

### Render Environment Variables (`backend/.env.example`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Live PostgreSQL connection string (for example Supabase or Render Postgres) |
| `JWT_SECRET` | Yes | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Yes | Secret for signing refresh tokens |
| `GEMINI_API_KEY` | For AI Studio | Server-side key for `/api/ai/generate` |
| `PAYMENT_WEBHOOK_SECRET` | For webhooks | HMAC-SHA256 secret verifying `X-Cre8ta-Signature` on `/api/payments/verify` |
| `CLIENT_URL` | Yes | Your Vercel frontend origin (for example `https://your-app.vercel.app`) |
| `FRONTEND_URL` | Optional | Secondary allowed frontend origin |
| `NODE_ENV` | Yes | `production` |

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

The frontend and local API run together on `http://localhost:3000`.

To run the Prisma + PostgreSQL backend locally instead:

```bash
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run dev
```

## API Endpoints

- `GET /health` & `GET /api/health`: Live database connectivity and service health probe
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh-token`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`: Password-hashed authentication with JWT tokens
- `GET /api/users/creators`, `GET /api/users/creators/:id`, `GET /api/users/profile`, `PUT /api/users/profile`: Creator discovery and profile management
- `GET /api/campaigns`, `GET /api/campaigns/brand/my-campaigns`, `GET /api/campaigns/:id`, `POST /api/campaigns`, `POST /api/campaigns/:id/publish`, `POST /api/campaigns/:id/close`, `DELETE /api/campaigns/:id`: Brand campaign lifecycle
- `POST /api/applications/:campaignId/apply`, `GET /api/applications/creator/my-applications`, `GET /api/applications/campaign/:campaignId`, `PUT /api/applications/:applicationId/status`: Creator applications
- `GET /api/payments/earnings`, `POST /api/payments/withdraw`, `POST /api/payments/verify`: ZAR earnings ledger, EFT withdrawal settlement, and signed idempotent payment webhooks
- `GET /api/analytics/creator/dashboard`, `GET /api/analytics/brand/dashboard`, `GET /api/analytics/trending`: Performance snapshots and trending creators
- `POST /api/ai/generate`: Captions, content ideas, bio optimizer, and brand pitches
