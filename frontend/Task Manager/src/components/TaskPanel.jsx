import { useState } from "react";

function TaskPanel({ tasks, selectedProjectId, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
  });
  const [editingTask, setEditingTask] = useState(null);

  async function handleCreate(event) {
    event.preventDefault();

    const created = await onCreate({
      ...form,
      dueDate: form.dueDate || null,
    });

    if (created) {
      setForm({ title: "", description: "", dueDate: "" });
    }
  }

  async function handleEdit(event) {
    event.preventDefault();

    const saved = await onUpdate(editingTask.id, {
      title: editingTask.title,
      description: editingTask.description,
      dueDate: editingTask.dueDate || null,
    });

    if (saved) setEditingTask(null);
  }

  function beginEdit(task) {
    setEditingTask({
      id: task.id,
      title: task.title,
      description: task.description || "",
      dueDate: task.due_date ? String(task.due_date).slice(0, 10) : "",
    });
  }

  if (!selectedProjectId) return null;

  return (
    <>
      <section className="project-panel">
        <h2>Lisää tehtävä</h2>

        <form className="project-form" onSubmit={handleCreate}>
          <label>
            Otsikko
            <input
              value={form.title}
              maxLength={200}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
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

          <label>
            Määräpäivä
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) =>
                setForm({ ...form, dueDate: event.target.value })
              }
            />
          </label>

          <button type="submit">Lisää tehtävä</button>
        </form>
      </section>

      <section className="tasks">
        <h2>Projektin tehtävät</h2>

        {tasks.length === 0 ? (
          <p>Projektissa ei ole vielä tehtäviä.</p>
        ) : (
          tasks.map((task) => (
            <article className="task-card" key={task.id}>
              {editingTask?.id === task.id ? (
                <form className="project-form" onSubmit={handleEdit}>
                  <label>
                    Otsikko
                    <input
                      value={editingTask.title}
                      onChange={(event) =>
                        setEditingTask({
                          ...editingTask,
                          title: event.target.value,
                        })
                      }
                      required
                    />
                  </label>

                  <label>
                    Kuvaus
                    <input
                      value={editingTask.description}
                      onChange={(event) =>
                        setEditingTask({
                          ...editingTask,
                          description: event.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Määräpäivä
                    <input
                      type="date"
                      value={editingTask.dueDate}
                      onChange={(event) =>
                        setEditingTask({
                          ...editingTask,
                          dueDate: event.target.value,
                        })
                      }
                    />
                  </label>

                  <button type="submit">Tallenna</button>
                  <button type="button" onClick={() => setEditingTask(null)}>
                    Peruuta
                  </button>
                </form>
              ) : (
                <div className="task-details">
                  <h3>{task.title}</h3>
                  <p>{task.description || "Ei kuvausta"}</p>
                  <p>
                    Määräpäivä:{" "}
                    {task.due_date
                      ? String(task.due_date).slice(0, 10)
                      : "Ei määräpäivää"}
                  </p>
                </div>
              )}

              <div className="task-actions">
                <label>
                  Tila
                  <select
                    value={task.status}
                    onChange={(event) =>
                      onUpdate(task.id, { status: event.target.value })
                    }
                  >
                    <option value="open">Avoin</option>
                    <option value="in_progress">Työn alla</option>
                    <option value="done">Valmis</option>
                  </select>
                </label>

                {editingTask?.id !== task.id && (
                  <button type="button" onClick={() => beginEdit(task)}>
                    Muokkaa
                  </button>
                )}

                <button type="button" onClick={() => onDelete(task.id)}>
                  Poista
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </>
  );
}

export default TaskPanel;
