# Integration guide: connected, not connected, and who must do what

## Architecture
```
React frontend (8443) --JWT--> backend (4001) --PostgreSQL
        \                          |-- AI_MODE=live --> Ujala /recommend (8001)
         \--> dev-stubs (4003)     |                \--> Shreya /eta (8002)  (BLS only; other types use backend fallback)
          (endpoints nobody built)
```
Raj's `integration/gateway` (5000) and `services/homecare-dashboard` (4000) exist but are not used by the frontend.

## Verified vs not verified
| Item | Status |
|---|---|
| Backend Ujala adapter against Ujala's real engine, 7 emergency types | **Tested here** (`check-ujala-adapter.cjs`: 7/7 pass after my patch; breathing failed before it) |
| dev-stubs | Tested here (`smoke-stubs.mjs`, 12 checks) |
| Frontend type-check | Only noise from missing React type packages; **not built or run** here |
| Backend + PostgreSQL, ETA, Playwright, Flutter, gateway | **Not run** here (no Postgres, no package installs) |

## Findings by repo
**Raj's integrated booking backend (`backend/`)**
- Already contains an adapter to Ujala's `/recommend` (`src/services/ujalaAdapter.js`). Works except **breathing**: it sent hospital category `general_emergency_hospital`, but Ujala's rule needs `emergency_hospital_with_respiratory_support`, so no hospitals came back. **Patched** (one condition). Raj/Ujala: confirm or fix upstream.
- If no ambulance of the recommended level is free, the adapter throws and the backend uses its fallback (acceptable, but AI is then skipped).
- ETA service supports only `BLS`; other types are rejected by design and the backend falls back to straight-line time. Shreya: add ICU/ALS/NEONATAL.
- `.env.example` lacked `JWT_SECRET` and `DATABASE_URL` (login fails without the first). Fixed in the example. No users were seeded: added `seeds/seedUsers.js`.
- Hospital capacity endpoints (`hospitalCapacityRoutes.js`, with ownership check) are written but **intentionally not mounted** in `server.js`, so the Admissions capacity screen still uses a stub.
- `GET /api/ambulances` and `/api/hospitals` have no authentication, so ambulance positions and driver names are public. CORS is open. Roles are only patient/ops/admin.
- A booking stores only emergency type and pickup coordinates (no address/phone/notes).
- Leftover `.bak` files and `.integration-booking-result.json` were not carried over.
**Home/dashboard backend (`services/homecare-dashboard`)**: despite the name, it is a Home Page and Dashboard API (home summary, dashboard summary, its own demo login with separate users). It has **no nurse/doctor/sample booking**. Not wired to the frontend.
**Raj's gateway (`integration/gateway`)**: `node_modules` and `.bak` files were committed (not carried over). Expects an "own backend" on 3000 that does not exist in the repo, so `/services/health` reports unhealthy until it does.
**Core backend**: `services/core-backend` and `services/booking-service` in Raj's repo are empty. Only a snapshot exists (`archive/core-backend-snapshot`).
**Mobile app**: placeholder API URL and an OTP login the booking backend lacks. Its Android signing keystore (`quickcare.jks`) was committed in the original repo and was **removed here**; if it was ever on GitHub, treat it as compromised, create a new one and purge history. Firebase keys (`firebase_options.dart`, `google-services.json`) should be restricted in the Firebase console.
**Frontend (mine)**: home-care booking, lab tests and hospital capacity/pre-admissions/transfers/documents/profile screens run on `dev-stubs`. `dev-stubs` read the JWT role without verifying it: dev only.

## Real vs stubbed in the frontend
Real backend: login, My bookings, ambulance booking/tracking/cancel, hospital Overview, Booking requests (dispatch, picked up, arriving, complete, cancel). Stubs: everything else listed above. To switch a screen over, build the endpoint, then remove its prefix from `STUB_PATHS` in `frontend/src/api.ts`.

## Who must do what
- **Kartik / Raj (booking backend):** auth on ambulance/hospital routes; mount hospital capacity routes and link hospital users; optional booking address/phone; home-care booking and lab APIs (nobody owns nurse/doctor visits yet: decide); hospital documents/pre-admissions/transfers/profile.
- **Ujala:** confirm the breathing patch; confirm which recommender repo is official; remove `recommender-lifeline` if superseded.
- **Shreya:** support more ambulance types in `/eta`; the saved model may not load with the installed scikit-learn (her notes say the service uses the baseline fallback).
- **Raj:** make the gateway and service map match reality (core backend, ports), keep contracts in `integration/docs`.
- **Samarth:** RBAC matrix, public-route fix, token storage, CORS, gateway rate limits.
- **Kuldeep:** point the Flutter app at the booking backend.
- **Shravani + Ujala:** run e2e against the real stack and fill `docs/E2E_TEST_EVIDENCE.md`.
