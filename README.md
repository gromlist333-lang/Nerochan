# Nerochan Monorepo (v1 skeleton)

Production-ready starter for **manga + gacha cards + P2P market + dual coins (earned + paid)**.

## Stack
- pnpm workspaces + turbo
- `apps/web`: Next.js App Router + TypeScript + Tailwind
- `apps/api`: NestJS + TypeScript + zod validation pipes
- `packages/db`: Prisma + PostgreSQL
- `packages/shared`: shared zod DTO schemas
- `packages/economy`: economy config
- Redis wired into API via ioredis
- Docker Compose in `infra/docker-compose.yml`

## Run
1. Install deps:
   ```bash
   pnpm install
   ```
2. Copy env examples:
   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```
3. Start all:
   ```bash
   pnpm dev
   ```

`pnpm dev` does:
- starts Postgres + Redis (`docker compose up -d`)
- runs migrations
- runs seed
- runs web + api in parallel

## Database commands
```bash
pnpm db:migrate
pnpm db:seed
```

## Architecture notes
- Ledger-first coin accounting (`coin_ledger` + transactional wallet updates).
- `CoinWallet` stores split balances: `balanceEarned` and `balancePaid`.
- Money-sensitive flows are transactional (`packs/buy`, `packs/open`, `market/buy`).
- Dev auth stub: `X-User-Id` header or `DEV_USER_ID` fallback (default user `id=1`).

## Next steps
1. Anti-fraud: rate limits, replay protection, suspicious pattern scoring, signed client events.
2. Payments: provider webhooks, idempotency keys, reconciliation jobs.
3. Auth: real JWT/session auth, refresh rotation, RBAC, device/session management.
