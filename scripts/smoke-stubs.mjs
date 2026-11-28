// Checks dev-stubs only (no database needed). Usage: node scripts/smoke-stubs.mjs
const B = "http://127.0.0.1:4003/api"; let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const tk = (role) => "x." + Buffer.from(JSON.stringify({ sub: "u", role })).toString("base64url") + ".y";
const call = async (p, o = {}, role) => { const r = await fetch(B + p, { ...o, headers: { "Content-Type": "application/json", ...(role ? { Authorization: "Bearer " + tk(role) } : {}) } }); return [r.status, await r.json().catch(() => null)]; };
let s, d; await call("/dev/reset", { method: "POST" });
[s] = await call("/lab/tests"); ok(s === 401, "no token -> 401");
[s] = await call("/hospital/capacity", {}, "patient"); ok(s === 403, "patient blocked from hospital stubs");
[s, d] = await call("/lab/tests", {}, "patient"); ok(s === 200 && d.data.length === 3, "lab tests in {data} envelope");
[s] = await call("/homecare/visits", { method: "POST", body: JSON.stringify({ type: "nurse" }) }, "patient"); ok(s === 400, "visit validation");
[s] = await call("/homecare/visits", { method: "POST", body: JSON.stringify({ type: "nurse", reason: "Dressing", date: "2030-01-01", timeSlot: "10:00-12:00", address: "12 Park Street", phone: "9876543210" }) }, "patient"); ok(s === 201, "nurse visit");
[s] = await call("/homecare/sample-collections", { method: "POST", body: JSON.stringify({ tests: ["t1"], date: "2030-01-01", timeSlot: "10:00-12:00", address: "12 Park Street", phone: "9876543210" }) }, "patient"); ok(s === 201, "sample collection");
[s, d] = await call("/homecare/bookings", {}, "patient"); ok(d.data.length === 2, "home-care list");
[s] = await call("/hospital/capacity", { method: "PUT", body: JSON.stringify({ generalBeds: -1, icuBeds: 1 }) }, "ops"); ok(s === 400, "capacity validation");
[s] = await call("/hospital/capacity", { method: "PUT", body: JSON.stringify({ generalBeds: 9, icuBeds: 2 }) }, "ops"); ok(s === 200, "capacity saved");
[s] = await call("/hospital/pre-admissions/p1", { method: "PATCH", body: JSON.stringify({ status: "accepted" }) }, "ops"); ok(s === 200, "accept pre-admission");
[s] = await call("/hospital/transfer-requests", { method: "POST", body: JSON.stringify({ patientName: "A B", priority: "critical", reason: "Cardiac", destination: "Apollo" }) }, "admin"); ok(s === 201, "transfer request");
[s] = await call("/hospital/profile", { method: "PUT", body: JSON.stringify({ name: "CityCare", phone: "9876541028" }) }, "ops"); ok(s === 200, "profile saved");
process.exit(fail ? 1 : 0);
