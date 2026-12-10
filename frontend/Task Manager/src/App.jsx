import { useState } from "react";
import "./App.css";

function App() {
  const [mode, setMode] = useState("login");

  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [session, setSession] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsLoading(true);

    const endpoint =
      mode === "register" ? "/api/auth/register" : "/api/auth/login";

    const payload =
      mode === "register"
        ? form
        : { email: form.email, password: form.password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Pyyntö epäonnistui.");
      }

      if (mode === "register") {
        setMode("login");
        setForm((currentForm) => ({ ...currentForm, name: "", password: "" }));
        setMessage(data.message || "Käyttäjätili luotiin. Kirjaudu sisään.");
      } else {
        setSession(data);
        setMessage(`Tervetuloa, ${data.user.name}!`);
      }
    } catch (requestError) {
      setError(requestError.message || "Palvelimeen ei saada yhteyttä.");
    } finally {
      setIsLoading(false);
    }
  }

  if (session) {
    return (
      <main className="auth-page">
        <section className="auth-card" aria-live="polite">
          <h1>TeamFlow</h1>
          <h2>Olet kirjautunut sisään</h2>
          <p>{message}</p>
          <p>{session.user.email}</p>
          <button className="auth-submit" onClick={() => setSession(null)}>
            Kirjaudu ulos
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>TeamFlow</h1>
        <h2>{mode === "register" ? "Luo käyttäjätili" : "Kirjaudu sisään"}</h2>
        <p className="auth-intro">
          {mode === "register"
            ? "Luo tili ja aloita projektien tehtävien hallinta."
            : "Kirjaudu sisään jatkaaksesi."}
        </p>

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

          <button className="auth-submit" type="submit" disabled={isLoading}>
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
            onClick={() => {
              setMode(mode === "register" ? "login" : "register");
              setMessage("");
              setError("");
            }}
          >
            {mode === "register" ? "Kirjaudu sisään" : "Rekisteröidy"}
          </button>
        </p>
      </section>
    </main>
  );
}

export default App;
