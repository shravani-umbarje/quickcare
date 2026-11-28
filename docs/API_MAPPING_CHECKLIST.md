# Frontend ↔ API mapping (REAL contract, read from backend/ source)
Envelope: success `{data}` (lists add `count,limit,offset`), error `{error:{code,message}}`. Auth: `Authorization: Bearer <JWT>`; roles `patient|ops|admin`.

| # | UI action | Call | Status |
|---|---|---|---|
| 1 | Login | `POST /api/auth/login {email,password}` → `{token,user{id,name,email,role}}` | Real |
| 2 | My bookings | `GET /api/bookings` (patient: own; ops/admin: all) | Real |
| 3 | Create ambulance booking | `POST /api/bookings {emergencyType,pickupLat,pickupLng}`; types: cardiac, trauma, stroke, maternity, breathing, burns, general; 409 `ACTIVE_BOOKING_EXISTS` if one is open | Real |
| 4 | Tracking | `GET /api/bookings/:id` (status, etaMinutes, ambulanceId, hospitalId, recommendationReason, aiStatus), `GET /api/ambulances/:id` (lat,lng,driverName,registrationNo,type), `GET /api/hospitals/:id` | Real |
| 5 | Cancel (patient) / advance (ops) | `PATCH /api/bookings/:id/status {status}`; flow requested→dispatched→picked_up→arriving→completed; cancel from requested/dispatched; patients may only cancel | Real |
| 6 | Hospital overview | `GET /api/bookings`, `/api/hospitals`, `/api/ambulances` (counts computed in UI) | Real |
| 7 | Lab tests; home visit; sample collection; home-care list | `GET /lab/tests`, `POST /homecare/visits`, `POST /homecare/sample-collections`, `GET /homecare/bookings` | **Stub** (Kartik) |
| 8 | Capacity, pre-admissions, transfer requests, documents, profile | `/hospital/capacity|pre-admissions|transfer-requests|documents|profile` | **Stub** (Archit/Kartik) |

Status values: requested, dispatched, picked_up, arriving, completed, cancelled. Live position comes from the ambulance row (updated by ops via `POST /api/ambulances/:id/location`); the page polls every 5 s.
