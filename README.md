# Anni Video

SaaS MVP monorepo: Next.js web app, Express API, Clerk auth, and Railway Postgres.

## Apps
- `apps/web`: Next.js App Router + Tailwind + Clerk
- `apps/api`: Express API + Postgres

## Local development
1) Install dependencies:
   `pnpm install`
2) Copy env files:
   - `apps/web/.env.example` -> `apps/web/.env`
   - `apps/api/.env.example` -> `apps/api/.env`
3) Run the API and web app in separate terminals:
   - `pnpm --filter @animate/api dev`
   - `pnpm --filter web dev`

## Environment variables
### `apps/web`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:4000`)
- `API_URL` (server-only override, defaults to `NEXT_PUBLIC_API_URL`)

### `apps/api`
- `PORT` (default: `4000`)
- `WEB_APP_URL` (e.g. `http://localhost:3000`)
- `DATABASE_URL`
- `DATABASE_SSL` (`true` on Railway)

## Railway deployment
Create two services from the repo root and use `pnpm --filter` commands.

### API service
- Build command: `pnpm install --frozen-lockfile && pnpm --filter @animate/api build`
- Start command: `pnpm --filter @animate/api start`
- Env: `DATABASE_URL`, `DATABASE_SSL=true`, `WEB_APP_URL`

### Web service
- Build command: `pnpm install --frozen-lockfile && pnpm --filter web build`
- Start command: `pnpm --filter web start`
- Env: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`,
  `NEXT_PUBLIC_API_URL`, `API_URL`