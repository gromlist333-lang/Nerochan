#!/usr/bin/env bash
set -euo pipefail

export DATABASE_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/nerochan}"
export REDIS_URL="${REDIS_URL:-redis://localhost:6379}"
export DEV_USER_ID="${DEV_USER_ID:-1}"

docker compose -f infra/docker-compose.yml up -d postgres redis
pnpm db:migrate
pnpm db:seed
pnpm turbo dev --parallel
