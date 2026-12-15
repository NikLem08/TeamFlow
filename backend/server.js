const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { pool, checkDatabaseConnection } = require("./db");

app.use(express.json());

function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Kirjaudu sisään jatkaaksesi" });
  }

  const token = authorization.slice("Bearer ".length).trim();

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return res.status(401).json({ error: "Kirjaudu sisään uudelleen." });
    }

    req.user = { id: userId };

    return next();
  } catch {
    return res.status(401).json({ error: "Kirjaudu sisään uudelleen." });
  }
}

app.get("/api/projects", requireAuth, async (req, res) => {
  try {
    const projects = await pool.query(
      `SELECT id, name, description, owner_id, created_at
       FROM projects
       WHERE owner_id = ?
       ORDER BY created_at DESC`,
      [req.user.id],
    );

    return res.json({ projects });
  } catch (error) {
    console.error("Project list failed:", error.message);
    return res
      .status(500)
      .json({ error: "Projektien lataaminen epäonnistui." });
  }
});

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

app.post("/api/projects", requireAuth, async (req, res) => {
  const body = req.body || {};

  const name = typeof body.name === "string" ? body.name.trim() : "";

  const description =
    typeof body.description === "string" ? body.description.trim() : null;

  if (!name || name.length > 150) {
    return res.status(400).json({
      error: "Anna projektin nimi (enintään 150 merkkiä).",
    });
  }

  try {
    const result = await pool.query(
      "INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)",
      [name, description, req.user.id],
    );

    return res.status(201).json({
      project: {
        id: Number(result.insertId),
        name,
        description,
        owner_id: req.user.id,
      },
    });
  } catch (error) {
    console.error("Project creation failed:", error.message);
    return res.status(500).json({ error: "Projektin luominen epäonnistui." });
  }
});

async function findOwnedProject(projectId, userId) {
  const id = Number(projectId);

  if (!Number.isSafeInteger(id) || id < 1) {
    return null;
  }

  const projects = await pool.query(
    "SELECT id, name, description, owner_id FROM projects WHERE id = ? AND owner_id = ? LIMIT 1",
    [id, userId],
  );

  return projects[0] || null;
}

app.get("/api/projects/:projectId/tasks", requireAuth, async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.projectId, req.user.id);

    if (!project) {
      return res.status(404).json({ error: "Projektia ei löytynyt." });
    }

    const tasks = await pool.query(
      `SELECT id, project_id, title, description, status, due_date, created_at, updated_at
       FROM tasks
       WHERE project_id = ?
       ORDER BY created_at DESC`,
      [project.id],
    );

    return res.json({ tasks });
  } catch (error) {
    console.error("Task list failed:", error.message);
    return res.status(500).json({ error: "Tehtävien lataaminen epäonnistui." });
  }
});

app.post("/api/projects/:projectId/tasks", requireAuth, async (req, res) => {
  const body = req.body || {};

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : null;
  const status = ["open", "in_progress", "done"].includes(body.status)
    ? body.status
    : "open";

  if (!title || title.length > 200) {
    return res.status(400).json({
      error: "Anna tehtävän otsikko (enintään 200 merkkiä).",
    });
  }

  const dueDate =
    typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
      ? body.dueDate
      : null;

  try {
    const project = await findOwnedProject(req.params.projectId, req.user.id);

    if (!project) {
      return res.status(404).json({ error: "Projektia ei löytynyt." });
    }

    const result = await pool.query(
      `INSERT INTO tasks (project_id, title, description, status, due_date)
       VALUES (?, ?, ?, ?, ?)`,
      [project.id, title, description, status, dueDate],
    );

    return res.status(201).json({
      task: {
        id: Number(result.insertId),
        project_id: project.id,
        title,
        description,
        status,
        dueDate,
      },
    });
  } catch (error) {
    console.error("Task creation failed:", error.message);
    return res.status(500).json({ error: "Tehtävän luominen epäonnistui." });
  }
});

app.patch("/api/tasks/:taskId", requireAuth, async (req, res) => {
  const body = req.body || {};

  try {
    const rows = await pool.query(
      `SELECT tasks.id
       FROM tasks
       JOIN projects ON projects.id = tasks.project_id
       WHERE tasks.id = ? AND projects.owner_id = ?
       LIMIT 1`,
      [Number(req.params.taskId), req.user.id],
    );

    if (!rows[0]) {
      return res.status(404).json({ error: "Tehtävää ei löytynyt." });
    }

    const updates = [];
    const values = [];

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title || title.length > 200) {
        return res
          .status(400)
          .json({ error: "Virheellinen tehtävän otsikko." });
      }
      updates.push("title = ?");
      values.push(title);
    }

    if (typeof body.description === "string") {
      updates.push("description = ?");
      values.push(body.description.trim());
    }

    if (["open", "in_progress", "done"].includes(body.status)) {
      updates.push("status = ?");
      values.push(body.status);
    }

    if (typeof body.dueDate === "string") {
      updates.push("due_date = ?");
      values.push(
        /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ? body.dueDate : null,
      );
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "Päivitettävä kenttä puuttuu." });
    }

    values.push(rows[0].id);

    await pool.query(
      `UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`,
      values,
    );

    return res.json({ message: "Tehtävä päivitettiin." });
  } catch (error) {
    console.error("Task update failed:", error.message);
    return res
      .status(500)
      .json({ error: "Tehtävän päivittäminen epäonnistui." });
  }
});

app.delete("/api/tasks/:taskId", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE tasks
       FROM tasks
       JOIN projects ON projects.id = tasks.project_id
       WHERE tasks.id = ? AND projects.owner_id = ?`,
      [Number(req.params.taskId), req.user.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Tehtävää ei löytynyt." });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Task deletion failed:", error.message);
    return res.status(500).json({ error: "Tehtävän poistaminen epäonnistui." });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
