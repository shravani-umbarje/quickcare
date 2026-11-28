@echo off
REM QuickCare full stack on Windows. Needs: Node 20.19+, pnpm, Python 3.10+, PostgreSQL running (or Docker: docker compose up -d db).
REM Create the database once:  createdb -U postgres healthplatform
node scripts\setup-env.mjs
start "backend (4001)" cmd /k "cd backend && npm install && cd .. && node scripts\run-with-env.mjs backend npm run db:migrate && node scripts\run-with-env.mjs backend npm run db:seed && node scripts\run-with-env.mjs backend npm run db:seed-users && node scripts\run-with-env.mjs backend npm start"
start "recommendation (8001)" cmd /k "cd services\recommendation && python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt && uvicorn api:app --port 8001"
start "eta (8002)" cmd /k "cd services\eta && python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt && uvicorn api.main:app --port 8002"
start "dev-stubs (4003)" cmd /k "node dev-stubs\server.mjs"
start "frontend (8443)" cmd /k "cd frontend && pnpm install && pnpm dev"
echo When all windows finish starting run: node scripts\smoke-stack.mjs   then open http://localhost:8443
