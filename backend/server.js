const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { pool, checkDatabaseConnection } = require("./db");
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

app.get("/api/db-health", async (req, res) => {
  try {
    await checkDatabaseConnection();
    res.json({ status: "ok" });
  } catch (error) {
    console.error("MariaDB connection check failed:", error.message);
    res
      .status(500)
      .json({ status: "error", message: "Tietokantayhteys epäonnistui" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  const body = req.body || {};

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Täytä kaikki kentät." });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return res.status(400).json({
      error: "Tarkista sähköpostiosoite ja käytä vähintään 8 merkin salasanaa.",
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash],
    );

    return res.status(201).json({
      id: Number(result.insertId),
      name,
      email,
      message: "Käyttäjätili luotiin onnistuneesti.",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "Sähköpostiosoite on jo käytössä." });
    }

    console.error("Registration failed:", error.message);
    return res.status(500).json({ error: "Rekisteröinti epäonnistui." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const body = req.body || {};

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "Täytä sähköpostiosoite ja salasana." });
  }

  try {
    const users = await pool.query(
      "SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    const user = users[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res
        .status(401)
        .json({ error: "Virheellinen sähköpostiosoite tai salasana." });
    }

    const token = jwt.sign(
      { sub: String(user.id), email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "2h" },
    );

    return res.json({
      token,
      user: { id: Number(user.id), name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ error: "Sisäänkirjautuminen epäonnistui." });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
