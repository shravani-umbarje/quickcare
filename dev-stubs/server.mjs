// DEV ONLY stand-ins for endpoints that the real backend does NOT have yet (home care, lab tests, hospital capacity,
// pre-admissions, transfer requests, documents, profile). Same envelope as the backend ({data} / {error:{code,message}}).
// It reads the role from the backend's JWT WITHOUT verifying it (dev only). Delete a route here once Archit/Kartik build the real one.
import http from "node:http";
const PORT = process.env.PORT || 4003, phoneOk = (v = "") => /^[6-9]\d{9}$/.test(String(v).replace(/[\s-]/g, "").replace(/^\+91/, ""));
const fresh = () => ({ homecare: [], transfers: [], tests: [{ id: "t1", name: "Thyroid profile" }, { id: "t2", name: "Complete blood count" }, { id: "t3", name: "HbA1c" }],
  docs: [{ id: "d1", name: "Registration certificate", uploadedAt: new Date().toISOString(), status: "verified" }], cap: { generalBeds: 12, icuBeds: 6 },
  profile: { name: "CityCare Hospital", registrationNo: "HSP-024", phone: "9876541028", address: "18, CMH Road, Gorakhpur" },
  pre: [{ id: "p1", patientName: "Rahul Verma", emergencyType: "cardiac", status: "pending" }, { id: "p2", patientName: "Meera Nair", emergencyType: "trauma", status: "pending" }] });
let db = fresh(), seq = 100; const id = (p) => p + ++seq;
const H = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS" };
const send = (res, c, b) => { res.writeHead(c, H); res.end(b === undefined ? "" : JSON.stringify(b)); };
const err = (res, c, code, message) => send(res, c, { error: { code, message } });
const role = (h = "") => { try { return JSON.parse(Buffer.from(h.slice(7).split(".")[1], "base64url").toString()).role; } catch { return null; } };
const raw = (req) => new Promise((r) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => r(Buffer.concat(c).toString())); });
http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204);
  const p = new URL(req.url, "http://x").pathname.replace(/^\/api/, ""), m = req.method, txt = await raw(req); let b = {};
  if ((req.headers["content-type"] || "").includes("json")) { try { b = JSON.parse(txt || "{}"); } catch { return err(res, 400, "VALIDATION_ERROR", "Invalid JSON"); } }
  if (p === "/health") return send(res, 200, { status: "ok", stub: true });
  if (m === "POST" && p === "/dev/reset") { db = fresh(); return send(res, 200, { data: { ok: true } }); }
  const r = role(req.headers.authorization); if (!r) return err(res, 401, "UNAUTHORIZED", "Authentication token required");
  const ok = (d, c = 200) => send(res, c, { data: d }), bad = (msg) => err(res, 400, "VALIDATION_ERROR", msg);
  if (p.startsWith("/hospital/") && !["ops", "admin"].includes(r)) return err(res, 403, "FORBIDDEN", "Insufficient permissions");
  let x;
  if (m === "GET" && p === "/lab/tests") return ok(db.tests);
  if (m === "GET" && p === "/homecare/bookings") return ok(db.homecare);
  if (m === "POST" && (p === "/homecare/visits" || p === "/homecare/sample-collections")) { const s = p.includes("sample");
    if (!b.date || !b.timeSlot || !b.address || !phoneOk(b.phone) || (s ? !b.tests?.length : !b.reason)) return bad("Please check the form fields");
    const h = { id: id("HC-"), type: s ? "sample" : b.type, scheduledFor: b.date, timeSlot: b.timeSlot, status: "scheduled" }; db.homecare.push(h); return ok(h, 201); }
  if (p === "/hospital/capacity") { if (m === "GET") return ok(db.cap); if (m === "PUT") { if (!Number.isInteger(b.generalBeds) || !Number.isInteger(b.icuBeds) || b.generalBeds < 0 || b.icuBeds < 0) return bad("Whole numbers only"); db.cap = { generalBeds: b.generalBeds, icuBeds: b.icuBeds }; return ok(db.cap); } }
  if (m === "GET" && p === "/hospital/pre-admissions") return ok(db.pre);
  if (m === "PATCH" && (x = p.match(/^\/hospital\/pre-admissions\/([^/]+)$/))) { const q = db.pre.find((i) => i.id === decodeURIComponent(x[1])); if (!q) return err(res, 404, "NOT_FOUND", "Not found"); if (!["accepted", "rejected"].includes(b.status)) return bad("Invalid status"); q.status = b.status; return ok(q); }
  if (p === "/hospital/transfer-requests") { if (m === "GET") return ok(db.transfers); if (m === "POST") { if (!b.patientName || !b.reason || !b.destination) return bad("Please check the form fields"); const t = { id: id("TR-"), ...b, status: "requested" }; db.transfers.push(t); return ok(t, 201); } }
  if (p === "/hospital/documents") { if (m === "GET") return ok(db.docs); if (m === "POST") { const n = /name="name"\r\n\r\n([^\r]*)/.exec(txt)?.[1]; if (!n) return bad("Document name required"); const d = { id: id("D-"), name: n, uploadedAt: new Date().toISOString(), status: "pending" }; db.docs.push(d); return ok(d, 201); } }
  if (p === "/hospital/profile") { if (m === "GET") return ok({ ...db.profile, readinessPercent: Object.values(db.profile).every(Boolean) ? 92 : 60 }); if (m === "PUT") { if (!b.name || !phoneOk(b.phone)) return bad("Please check the form fields"); db.profile = { ...db.profile, ...b }; return ok(db.profile); } }
  err(res, 404, "NOT_FOUND", `Not found: ${m} ${p}`);
}).listen(PORT, () => console.log(`DEV stubs on http://127.0.0.1:${PORT}/api (endpoints missing from the real backend)`));
