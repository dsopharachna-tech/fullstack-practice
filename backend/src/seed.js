import bcrypt from "bcryptjs";
import pool from "./db.js";

const name = "Admin";
const email = "admin@test.com";
const password = "admin123";
const role = "admin";

const hash = await bcrypt.hash(password, 10);

await pool.query(
  `INSERT INTO users (name, email, password_hash, role)
   VALUES ($1, $2, $3, $4)
   ON CONFLICT (email) DO NOTHING`,
  [name, email, hash, role]
);

console.log(`User ready: ${email} / ${password}`);
await pool.end();