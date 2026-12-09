import { useState } from "react";
import "./App.css";

function App() {
  // Выбираем, какую форму показать: вход или регистрацию.
  const [mode, setMode] = useState("login");

  // Храним введённые значения формы, чтобы React мог ими управлять.
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  // Состояния для сообщения, ошибки и блокировки кнопки во время запроса.
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // После входа здесь временно храним ответ сервера с пользователем и JWT-токеном.
  const [session, setSession] = useState(null);

  // Обновляем только то поле, в котором пользователь печатает.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  // Отправляем форму в Express при нажатии кнопки.
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsLoading(true);

    // Выбираем backend-маршрут по режиму формы.
    const endpoint =
      mode === "register" ? "/api/auth/register" : "/api/auth/login";

    // При входе имя не нужно, поэтому не отправляем его серверу.
    const payload =
      mode === "register"
        ? form
        : { email: form.email, password: form.password };

    try {
      // Vite-прокси перенаправит этот запрос с frontend на Express-порт 3000.
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // Преобразуем JSON-ответ сервера в объект JavaScript.
      const data = await response.json();

      // Сервер возвращает ошибку, например если email уже зарегистрирован.
      if (!response.ok) {
        throw new Error(data.error || "Pyyntö epäonnistui.");
      }

      if (mode === "register") {
        // После регистрации предлагаем войти с только что созданной учётной записью.
        setMode("login");
        setForm((currentForm) => ({ ...currentForm, name: "", password: "" }));
        setMessage(data.message || "Käyttäjätili luotiin. Kirjaudu sisään.");
      } else {
        // Сохраняем токен в памяти React, не записывая его в localStorage.
        setSession(data);
        setMessage(`Tervetuloa, ${data.user.name}!`);
      }
    } catch (requestError) {
      // Показываем сообщение backend или понятное сообщение при сетевой ошибке.
      setError(requestError.message || "Palvelimeen ei saada yhteyttä.");
    } finally {
      // Разблокируем кнопку и при успехе, и при ошибке.
      setIsLoading(false);
    }
  }

  // Для этого первого шага показываем простое подтверждение входа.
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
              // Vaihdamme lomaketta ja tyhjennämme aiemman ilmoituksen.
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
