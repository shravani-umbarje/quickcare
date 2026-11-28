// Runs the backend's Ujala adapter against Ujala's REAL engine for every emergency type. Usage (from repo root): node scripts/check-ujala-adapter.cjs
const path = require("path"), { execFileSync } = require("child_process"), root = path.resolve(__dirname, "..");
const { toUjalaRequest, fromUjalaResponse } = require(path.join(root, "backend/src/services/ujalaAdapter.js"));
const HC = { cardiac: "cardiac", trauma: "trauma", stroke: "neuro", maternity: "maternity", breathing: "general", burns: "burns", general: "general" };
const amb = ["BLS", "ALS", "ICU", "NEONATAL"].map((t, i) => ({ id: "AMB-" + t, type: t, lat: 26.75 + i * 0.01, lng: 83.38, distanceKm: 1 + i }));
const py = `import sys,json;sys.path.insert(0,r"${path.join(root, "services/recommendation")}");from recommender import recommend;r=json.loads(sys.stdin.read());print(json.dumps(recommend(r["emergencyType"],r["patientLat"],r["patientLng"],r["ambulances"],r["hospitals"])))`;
let bad = 0;
for (const et of Object.keys(HC)) {
  const hs = [{ id: "H1", category: HC[et], icuBedsFree: 4, pmjayEmpanelled: true, lat: 26.76, lng: 83.37 }, { id: "H2", category: HC[et], icuBedsFree: 1, pmjayEmpanelled: false, lat: 26.9, lng: 83.5 }];
  const req = toUjalaRequest({ emergencyType: et, patientLat: 26.75, patientLng: 83.38, ambulances: amb, hospitals: hs });
  const res = JSON.parse(execFileSync(process.env.PYTHON || "python3", ["-c", py], { input: JSON.stringify(req) }).toString());
  let out; try { out = fromUjalaResponse(res, amb); } catch (e) { console.log("FAIL", et, e.message); bad++; continue; }
  const good = out.topHospitals.length > 0; if (!good) bad++; console.log(good ? "PASS" : "FAIL", et, out.ambulanceType, out.hospitalCategory, JSON.stringify(out.topHospitals));
}
process.exit(bad ? 1 : 0);
