import { useState } from "react";

function ProjectPanel({ projects, selectedProjectId, onSelect, onCreate }) {
  const [form, setForm] = useState({ name: "", description: "" });

  async function handleSubmit(event) {
    event.preventDefault();

    const created = await onCreate(form);
    if (created) setForm({ name: "", description: "" });
  }

  return (
    <section className="project-panel">
      <h2>Luo projekti</h2>

      <form className="project-form" onSubmit={handleSubmit}>
        <label>
          Projektin nimi
          <input
            value={form.name}
            maxLength={150}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>

        <label>
          Kuvaus
          <input
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
        </label>

        <button type="submit">Luo projekti</button>
      </form>

      <h2>Omat projektit</h2>

      {projects.length === 0 ? (
        <p>Sinulla ei ole vielä projekteja.</p>
      ) : (
        <label className="project-select-label">
          Valitse projekti
          <select value={selectedProjectId} onChange={onSelect}>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  );
}

export default ProjectPanel;
