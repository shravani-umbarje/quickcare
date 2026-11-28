# End-to-end test evidence (fill in after running; do not pre-fill)
Run `start.bat`/`./start.sh`, then `node scripts/smoke-stack.mjs`, then `cd e2e && pnpm test` and `pnpm report`. Keep the HTML report and screenshots outside the repo.

| # | Scenario | Backend used | Run by | Date | Result | Evidence |
|---|---|---|---|---|---|---|
| 1 | Wrong password shows backend message | real | | | | |
| 2 | Patient books, ops dispatches, patient sees update, cancels | real + DB | | | | |
| 3 | Booking appears in My bookings | real + DB | | | | |
| 4 | Home nurse + sample collection | **stub** | | | | |
| 5 | Hospital overview, capacity, pre-admission, profile | real (overview) + **stub** | | | | |
| 6 | AI live mode: booking has `aiStatus: ok` (not `fallback`) | real + Ujala + ETA | | | | |
Rows marked stub do not prove persisted data; they need the real endpoints.
