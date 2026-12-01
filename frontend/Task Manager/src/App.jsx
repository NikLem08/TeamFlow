import "./App.css";

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h1>Task Manager</h1>

        <nav>
          <a className="active" href="#">
            Dashboard
          </a>
          <a href="#">My Tasks</a>
          <a href="#">Projects</a>
          <a href="#">Team</a>
        </nav>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome to your workspace!</p>
          </div>
          <button>+ New Task</button>
        </header>

        <section className="stats">
          <div className="stat-card">
            <h3>Total Tasks</h3>
            <p>0</p>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <p>0</p>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <p>0</p>
          </div>
        </section>

        <section className="tasks">
          <h2>Recent Tasks</h2>
        </section>
      </main>
    </div>
  );
}

export default App;
