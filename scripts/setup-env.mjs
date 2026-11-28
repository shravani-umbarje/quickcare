// Creates backend/.env (random JWT secret) and frontend/.env if missing. Never overwrites existing files. Dev defaults only.
import { existsSync, writeFileSync, copyFileSync } from "node:fs"; import { randomBytes } from "node:crypto";
if (!existsSync("backend/.env")) writeFileSync("backend/.env", `PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=healthplatform
DB_USER=postgres
DB_PASSWORD=devpassword
DATABASE_URL=postgres://postgres:devpassword@localhost:5432/healthplatform
JWT_SECRET=${randomBytes(32).toString("hex")}
AI_MODE=live
RECOMMEND_URL=http://localhost:8001
ETA_URL=http://localhost:8002
`) , console.log("created backend/.env (set DB_PASSWORD to your local Postgres password if different)");
if (!existsSync("frontend/.env")) copyFileSync("frontend/.env.example", "frontend/.env"), console.log("created frontend/.env");
