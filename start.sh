#!/usr/bin/env bash
# QuickCare full stack (Mac/Linux/Git Bash). Needs Node 20.19+, pnpm, Python 3.10+, PostgreSQL (or: docker compose up -d db).
set -e; node scripts/setup-env.mjs
(cd backend && npm install) && node scripts/run-with-env.mjs backend npm run db:migrate && node scripts/run-with-env.mjs backend npm run db:seed && node scripts/run-with-env.mjs backend npm run db:seed-users && node scripts/run-with-env.mjs backend npm start &
(cd services/recommendation && python -m venv .venv && . .venv/bin/activate && pip install -q -r requirements.txt && uvicorn api:app --port 8001) &
(cd services/eta && python -m venv .venv && . .venv/bin/activate && pip install -q -r requirements.txt && uvicorn api.main:app --port 8002) &
node dev-stubs/server.mjs &
(cd frontend && pnpm install && pnpm dev) &
wait
