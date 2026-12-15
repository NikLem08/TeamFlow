import { useState } from "react";
import AuthForm from "./components/AuthForm";
import ProjectPanel from "./components/ProjectPanel";
import TaskPanel from "./components/TaskPanel";
import { loginUser, registerUser } from "./api/auth";
import { createProject, getProjects } from "./api/projects";
import { createTask, deleteTask, getTasks, updateTask } from "./api/tasks";
import "./App.css";

function App() {
  const [session, setSession] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function loadTasks(token, projectId) {
    const data = await getTasks(token, projectId);
    setTasks(data.tasks);
  }

  async function loadProjects(token) {
    const data = await getProjects(token);
    setProjects(data.projects);

    if (data.projects.length > 0) {
      const firstId = String(data.projects[0].id);
      setSelectedProjectId(firstId);
      await loadTasks(token, firstId);
    } else {
      setSelectedProjectId("");
      setTasks([]);
    }
  }

  async function handleAuthSubmit(mode, form) {
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      if (mode === "register") {
        const data = await registerUser(form);
        setMessage(data.message);
        return data;
      }

      const data = await loginUser({
        email: form.email,
        password: form.password,
      });

      setSession(data);

      try {
        await loadProjects(data.token);
      } catch (loadError) {
        setError(loadError.message);
      }

      return data;
    } catch (requestError) {
      setError(requestError.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateProject(form) {
    setError("");

    try {
      const data = await createProject(session.token, form);
      const project = data.project;

      setProjects((current) => [project, ...current]);
      setSelectedProjectId(String(project.id));
      await loadTasks(session.token, project.id);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  async function handleSelectProject(event) {
    const projectId = event.target.value;
    setSelectedProjectId(projectId);
    setError("");

    try {
      await loadTasks(session.token, projectId);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleCreateTask(task) {
    setError("");

    try {
      await createTask(session.token, selectedProjectId, task);
      await loadTasks(session.token, selectedProjectId);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  async function handleUpdateTask(taskId, changes) {
    setError("");

    try {
      await updateTask(session.token, taskId, changes);
      await loadTasks(session.token, selectedProjectId);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm("Haluatko varmasti poistaa tehtävän?")) return;

    setError("");

    try {
      await deleteTask(session.token, taskId);
      setTasks((current) => current.filter((task) => task.id !== taskId));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleLogout() {
    setSession(null);
    setProjects([]);
    setSelectedProjectId("");
    setTasks([]);
    setError("");
    setMessage("");
  }

  if (!session) {
    return (
      <AuthForm
        onSubmit={handleAuthSubmit}
        error={error}
        message={message}
        isLoading={isLoading}
      />
    );
  }

  const inProgressCount = tasks.filter(
    (task) => task.status === "in_progress",
  ).length;
  const completedCount = tasks.filter((task) => task.status === "done").length;

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>TeamFlow</h1>
        <button type="button" onClick={handleLogout}>
          Kirjaudu ulos
        </button>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <h2>Tervetuloa, {session.user.name}!</h2>
            <p>Hallitse projektejasi ja tehtäviäsi.</p>
          </div>
        </header>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <ProjectPanel
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelect={handleSelectProject}
          onCreate={handleCreateProject}
        />

        {selectedProjectId && (
          <>
            <section className="stats">
              <div className="stat-card">
                <h3>Tehtäviä yhteensä</h3>
                <p>{tasks.length}</p>
              </div>
              <div className="stat-card">
                <h3>Työn alla</h3>
                <p>{inProgressCount}</p>
              </div>
              <div className="stat-card">
                <h3>Valmiit</h3>
                <p>{completedCount}</p>
              </div>
            </section>

            <TaskPanel
              tasks={tasks}
              selectedProjectId={selectedProjectId}
              onCreate={handleCreateTask}
              onUpdate={handleUpdateTask}
              onDelete={handleDeleteTask}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
