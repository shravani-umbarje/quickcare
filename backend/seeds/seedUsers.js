// DEV ONLY: synthetic users for local testing (the original seed.js seeds ambulances and hospitals, not users).
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');
const users = [
  ['USR-0001', 'Arjun Kapoor (demo patient)', 'patient@example.com', 'patient', '9876500001'],
  ['USR-0002', 'Meera Nair (demo patient 2)', 'patient2@example.com', 'patient', '9876500002'],
  ['USR-0003', 'CityCare Ops (demo)', 'ops@example.com', 'ops', '9876500003'],
  ['USR-0004', 'Platform Admin (demo)', 'admin@example.com', 'admin', '9876500004'],
];
(async () => {
  if (process.env.NODE_ENV === 'production' && !process.env.DEMO_PASSWORD) throw new Error('Set DEMO_PASSWORD to a strong value before seeding a public deployment');
  const hash = await bcrypt.hash(process.env.DEMO_PASSWORD || 'demo1234', 10);
  for (const [id, name, email, role, phone] of users) {
    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, phone) VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role`, [id, name, email, hash, role, phone]);
  }
  console.log(process.env.DEMO_PASSWORD ? 'Seeded demo users with your DEMO_PASSWORD' : 'Seeded demo users (password: demo1234, local only)'); await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
