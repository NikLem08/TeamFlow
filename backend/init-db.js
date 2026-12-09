const { pool } = require("./db");

async function createUsersTable() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);

    console.log("Käyttäjätaulukko on valmis.");
  } catch (error) {
    console.error("Taulukon luonti epäonnistui:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

createUsersTable();
