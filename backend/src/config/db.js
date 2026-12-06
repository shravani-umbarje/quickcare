require('dotenv').config();

const { Pool } = require('pg');

// Local: DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD. Hosted (Neon, Render, ...): set DATABASE_URL and DB_SSL=true.
const ssl = process.env.DB_SSL === 'true' ? true : undefined;
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL, ssl }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl,
      }
);

module.exports = pool;
