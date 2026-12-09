const path = require("path");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const mariadb = require("mariadb");

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
});

async function checkDatabaseConnection() {
  const rows = await pool.query("SELECT 1 AS connected");
  return rows[0].connected === 1;
}

module.exports = { pool, checkDatabaseConnection };
