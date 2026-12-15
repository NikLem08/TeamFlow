import { useState } from "react";

function AuthForm({ onSubmit, error, message, isLoading }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const result = await onSubmit(mode, form);

    if (mode === "register" && result) {
      setMode("login");
      setForm((current) => ({ ...current, name: "", password: "" }));
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>TeamFlow</h1>
        <h2>{mode === "register" ? "Luo käyttäjätili" : "Kirjaudu sisään"}</h2>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              Nimi
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </label>
          )}

          <label>
            Sähköposti
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>

          <label>
            Salasana
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              minLength={8}
              required
            />
          </label>

          {message && <p className="auth-message">{message}</p>}
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" disabled={isLoading}>
            {isLoading
              ? "Hetki..."
              : mode === "register"
                ? "Luo käyttäjätili"
                : "Kirjaudu sisään"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "register"
            ? "Onko sinulla jo tili?"
            : "Eikö sinulla ole tiliä?"}{" "}
          <button
            type="button"
            onClick={() => setMode(mode === "register" ? "login" : "register")}
          >
            {mode === "register" ? "Kirjaudu sisään" : "Rekisteröidy"}
          </button>
        </p>
      </section>
    </main>
  );
}

export default AuthForm;
