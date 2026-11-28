# QuickCare: Emergency & Home Healthcare Platform (integrated repo)

| Folder | What | Owner (per Raj's integration map) |
|---|---|---|
| `backend/` | **Booking backend** (Node/Express + PostgreSQL): auth (JWT), bookings, ambulances, hospitals, GPS. This is Raj's integrated copy (`services/booking-backend`), with Ujala/ETA clients | Kartik / Raj |
| `services/recommendation/` | Ujala's recommendation engine, `POST /recommend` (port 8001) | Ujala |
| `services/eta/` | Shreya's ETA service, `POST /eta` (port 8002) | Shreya |
| `services/homecare-dashboard/` | Home-page and dashboard summary API (port 4000). **Not home-care booking.** Not started by default | home page owner |
| `integration/gateway/` | Raj's Express gateway (port 5000): health proxy and a few routes. Optional; the frontend does not use it | Raj |
| `integration/` (docs, individual tasks) | Raj's integration map, hospital-capacity docs, recommendation plan | Raj / Kartik |
| `frontend/` | React/Tailwind Patient + Hospital/ops portals, connected to `backend/` | Shravani + Ujala |
| `mobile/flutter-app/` | Flutter patient/crew app. **Not connected yet** | Kuldeep |
| `dev-stubs/` | DEV ONLY stand-ins for endpoints nobody has built (home-care booking, lab tests, hospital capacity/pre-admissions/transfers/documents/profile) | delete as real APIs arrive |
| `archive/core-backend-snapshot/` | Snapshot ("backup before implementation") of the NestJS-style core backend (OTP auth, dispatch, trips, tracking). Not runnable here: Raj's `core-backend` folder is empty. Reference only | Raj |
| `services/recommender-lifeline/` | Earlier recommender prototype. **Unused**; remove when Ujala confirms | Ujala |
| `e2e/`, `scripts/` | Playwright tests, smoke checks, env setup | shared |

Ports: backend 4001 · home/dashboard 4000 · dev-stubs 4003 · recommendation 8001 · eta 8002 · gateway 5000 · frontend 8443 · Postgres 5432

## Run (Windows `start.bat`, Mac/Linux `./start.sh`)
1. Install Node 20.19+, pnpm (`npm i -g pnpm`), Python 3.10+, PostgreSQL (or `docker compose up -d db`). Create the database once: `createdb -U postgres healthplatform`.
2. First run creates `backend/.env` and `frontend/.env` (random JWT secret). If your Postgres password is not `devpassword`, edit `backend/.env`. Never commit `.env`.
3. The script migrates and seeds the database (ambulances, hospitals, demo users) and starts everything.
4. Open http://localhost:8443. Demo logins (synthetic, password `demo1234`): `patient@example.com` (patient portal), `ops@example.com` / `admin@example.com` (hospital/ops portal).

## Check it
```
node scripts/smoke-stack.mjs            # backend + DB + Ujala + ETA + stubs
node scripts/check-ujala-adapter.cjs    # backend adapter vs Ujala's real engine, all 7 emergency types
node scripts/smoke-stubs.mjs            # stubs only (no database)
cd backend && npm test                  # their tests (they report passing)
cd services/recommendation && pytest ; cd ../eta && pytest
cd frontend && pnpm build
cd e2e && pnpm install && npx playwright install chromium && pnpm test
```
Record results in `docs/E2E_TEST_EVIDENCE.md`. Read `docs/INTEGRATION.md` for findings and who must do what.
