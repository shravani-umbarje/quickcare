// Checks the running stack at the API level. Usage: node scripts/smoke-stack.mjs
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const get = async (u, o = {}) => { try { const r = await fetch(u, o); return [r.status, await r.json().catch(() => null)]; } catch (e) { return [0, { error: e.message }]; } };
const post = (u, body, h = {}) => get(u, { method: "POST", headers: { "Content-Type": "application/json", ...h }, body: JSON.stringify(body) });
const A = "http://localhost:4001/api"; let s, d;
[s, d] = await get(A + "/health"); ok(s === 200, "backend up (4001)");
const tok = {}; for (const [k, e] of [["patient", "patient@example.com"], ["ops", "ops@example.com"], ["admin", "admin@example.com"]]) { [s, d] = await post(A + "/auth/login", { email: e, password: "demo1234" }); tok[k] = d?.data?.token; ok(s === 200 && tok[k], "login " + k + " (run npm run db:seed-users)"); }
[s] = await post(A + "/auth/login", { email: "patient@example.com", password: "wrong" }); ok(s === 401, "wrong password gives 401");
[s, d] = await get(A + "/bookings", { headers: { Authorization: "Bearer " + tok.patient } }); ok(s === 200 && Array.isArray(d?.data), "patient lists own bookings");
[s, d] = await get(A + "/hospitals"); ok(s === 200 && d?.data?.length > 0, "hospitals seeded (npm run db:seed)");
[s, d] = await get(A + "/ambulances"); ok(s === 200 && d?.data?.length > 0, "ambulances seeded");
[s, d] = await post("http://localhost:8001/recommend", { emergencyType: "cardiac", patientLat: 26.75, patientLng: 83.38, ambulances: [{ id: "A1", category: "ALS", available: true }], hospitals: [{ id: "H1", category: "cardiac_capable_emergency_hospital", freeBeds: 3, pmjay: true, lat: 26.76, lng: 83.37 }] });
ok(s === 200 && d?.ambulanceType && Array.isArray(d?.topHospitals), "Ujala /recommend (8001)");
[s, d] = await post("http://localhost:8002/eta", { fromLat: 26.76, fromLng: 83.37, toLat: 26.75, toLng: 83.38, hour: 14, ambulanceType: "BLS" }); ok(s === 200 && typeof d?.etaMinutes === "number", "Shreya /eta (8002)");
[s] = await get("http://localhost:4003/api/health"); ok(s === 200, "dev stubs up (4003)");
process.exit(fail ? 1 : 0);
