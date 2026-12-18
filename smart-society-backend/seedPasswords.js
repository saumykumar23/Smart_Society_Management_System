require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function run() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  const testPassword = 'password123'; // sab users ka test password
  const hash = await bcrypt.hash(testPassword, 10);

  const [result] = await pool.query('UPDATE users SET password_hash = ?', [hash]);
  console.log(`✅ Updated ${result.affectedRows} users with test password: "${testPassword}"`);
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});