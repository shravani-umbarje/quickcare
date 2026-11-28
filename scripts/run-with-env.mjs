// Runs a command with the variables from backend/.env loaded (node-pg-migrate needs DATABASE_URL). Usage: node scripts/run-with-env.mjs <dir> <command...>
import { readFileSync, existsSync } from "node:fs"; import { spawn } from "node:child_process";
const [dir, ...cmd] = process.argv.slice(2), env = { ...process.env };
if (existsSync("backend/.env")) for (const l of readFileSync("backend/.env", "utf8").split(/\r?\n/)) { const m = /^\s*([A-Z_]+)\s*=\s*(.*)$/.exec(l); if (m && !l.trim().startsWith("#")) env[m[1]] = m[2]; }
spawn(cmd.join(" "), { cwd: dir, env, stdio: "inherit", shell: true }).on("exit", (c) => process.exit(c ?? 1));
