import { useCallback, useEffect, useState } from "react";
import type { AuthPayload, Game, GameForm } from "./types";
import {
  clearAuth,
  createGame,
  deleteGame,
  fetchGames,
  loadAuth,
  login,
  register,
  saveAuth,
  updateGame,
} from "./api";

type Tab = "catalog" | "admin";

const emptyForm: GameForm = {
  title: "",
  description: "",
  price: "",
  genre: "",
  releaseYear: "",
  stockQuantity: "0",
};

function formatPrice(n: number) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(n);
}

function gameToForm(g: Game): GameForm {
  return {
    title: g.title,
    description: g.description ?? "",
    price: String(g.price),
    genre: g.genre ?? "",
    releaseYear: g.releaseYear != null ? String(g.releaseYear) : "",
    stockQuantity: String(g.stockQuantity),
  };
}

function buildGamePayload(f: GameForm): Record<string, unknown> {
  const price = Number(f.price.replace(",", "."));
  const stock = Number(f.stockQuantity);
  const yearRaw = f.releaseYear.trim();
  const payload: Record<string, unknown> = {
    title: f.title.trim(),
    description: f.description.trim() || null,
    price,
    genre: f.genre.trim() || null,
    stockQuantity: stock,
  };
  if (yearRaw) {
    payload.releaseYear = Number(yearRaw);
  }
  return payload;
}

export default function App() {
  const [auth, setAuth] = useState<AuthPayload | null>(() => loadAuth());
  const [tab, setTab] = useState<Tab>("catalog");
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Game | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authUser, setAuthUser] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [gameModal, setGameModal] = useState<{
    mode: "create" | "edit";
    form: GameForm;
    id?: number;
  } | null>(null);

  const refreshGames = useCallback(async () => {
    setError(null);
    try {
      const list = await fetchGames();
      setGames(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить игры");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshGames();
  }, [refreshGames]);

  useEffect(() => {
    if (tab === "admin" && auth?.role !== "ADMIN") {
      setTab("catalog");
    }
  }, [auth, tab]);

  function onLogout() {
    clearAuth();
    setAuth(null);
    setTab("catalog");
  }

  function persistAuth(a: AuthPayload) {
    saveAuth(a);
    setAuth(a);
    setAuthOpen(false);
    setAuthPass("");
    setAuthEmail("");
  }

  async function onSubmitAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setError(null);
    try {
      if (authMode === "login") {
        const a = await login(authUser, authPass);
        persistAuth(a);
      } else {
        const a = await register(authUser, authEmail, authPass);
        persistAuth(a);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка авторизации");
    } finally {
      setAuthBusy(false);
    }
  }

  async function onSaveGame(e: React.FormEvent) {
    e.preventDefault();
    if (!gameModal) return;
    const body = buildGamePayload(gameModal.form);
    setAuthBusy(true);
    setError(null);
    try {
      if (gameModal.mode === "create") {
        await createGame(body);
      } else if (gameModal.id != null) {
        await updateGame(gameModal.id, body);
      }
      setGameModal(null);
      await refreshGames();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setAuthBusy(false);
    }
  }

  async function onDelete(id: number) {
    if (!confirm("Удалить игру?")) return;
    setError(null);
    try {
      await deleteGame(id);
      await refreshGames();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось удалить");
    }
  }

  return (
    <div className="shell">
      <header className="header">
        <div className="brand">
          <h1>Game Store</h1>
          <span>каталог видеоигр</span>
        </div>
        <div className="header-actions">
          {auth ? (
            <>
              <div className="pill">
                <strong>{auth.username}</strong> · {auth.role}
              </div>
              {auth.role === "ADMIN" && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setTab("admin")}
                >
                  Админ
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setTab("catalog")}
              >
                Каталог
              </button>
              <button type="button" className="btn btn-ghost" onClick={onLogout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setAuthMode("login");
                  setAuthOpen(true);
                }}
              >
                Войти
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setAuthMode("register");
                  setAuthOpen(true);
                }}
              >
                Регистрация
              </button>
            </>
          )}
        </div>
      </header>

      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      <nav className="tabs">
        <button
          type="button"
          className={tab === "catalog" ? "active" : ""}
          onClick={() => setTab("catalog")}
        >
          Каталог
        </button>
        {auth?.role === "ADMIN" && (
          <button
            type="button"
            className={tab === "admin" ? "active" : ""}
            onClick={() => setTab("admin")}
          >
            Управление
          </button>
        )}
      </nav>

      {tab === "catalog" && (
        <>
          {loading ? (
            <p className="empty">Загрузка…</p>
          ) : games.length === 0 ? (
            <p className="empty">Пока нет игр. Администратор может добавить позиции.</p>
          ) : (
            <div className="grid">
              {games.map((g) => (
                <article key={g.id} className="card">
                  <h3>{g.title}</h3>
                  <div className="card-meta">
                    {g.genre && <span>{g.genre}</span>}
                    {g.releaseYear != null && <span>{g.releaseYear}</span>}
                  </div>
                  {g.description && (
                    <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--muted)", lineHeight: 1.45 }}>
                      {g.description.length > 120
                        ? `${g.description.slice(0, 120)}…`
                        : g.description}
                    </p>
                  )}
                  <div className="price">{formatPrice(g.price)}</div>
                  <div className="stock">В наличии: {g.stockQuantity}</div>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setDetail(g)}
                    >
                      Подробнее
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "admin" && auth?.role === "ADMIN" && (
        <>
          <div className="link-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                setGameModal({ mode: "create", form: { ...emptyForm } })
              }
            >
              + Добавить игру
            </button>
            <span className="hint">
              Учётные данные по умолчанию: <code>admin</code> / <code>admin123</code>
            </span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Цена</th>
                  <th>Шт.</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {games.map((g) => (
                  <tr key={g.id}>
                    <td>{g.title}</td>
                    <td>{formatPrice(g.price)}</td>
                    <td>{g.stockQuantity}</td>
                    <td className="t-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() =>
                          setGameModal({
                            mode: "edit",
                            id: g.id,
                            form: gameToForm(g),
                          })
                        }
                      >
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => onDelete(g.id)}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {authOpen && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) setAuthOpen(false);
          }}
        >
          <div className="modal" role="dialog" aria-labelledby="auth-title">
            <h2 id="auth-title">
              {authMode === "login" ? "Вход" : "Регистрация"}
            </h2>
            <form onSubmit={onSubmitAuth}>
              <div className="form-group">
                <label htmlFor="u">Логин</label>
                <input
                  id="u"
                  value={authUser}
                  onChange={(e) => setAuthUser(e.target.value)}
                  autoComplete="username"
                  required
                  minLength={3}
                />
              </div>
              {authMode === "register" && (
                <div className="form-group">
                  <label htmlFor="em">Email</label>
                  <input
                    id="em"
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="p">Пароль</label>
                <input
                  id="p"
                  type="password"
                  value={authPass}
                  onChange={(e) => setAuthPass(e.target.value)}
                  autoComplete={
                    authMode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={6}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={authBusy}>
                  {authBusy ? "…" : authMode === "login" ? "Войти" : "Создать аккаунт"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() =>
                    setAuthMode(authMode === "login" ? "register" : "login")
                  }
                >
                  {authMode === "login" ? "Нет аккаунта?" : "Уже есть аккаунт"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detail && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) setDetail(null);
          }}
        >
          <div className="modal" role="dialog">
            <h2>{detail.title}</h2>
            <div className="card-meta" style={{ marginBottom: "0.75rem" }}>
              {detail.genre && <span>{detail.genre}</span>}
              {detail.releaseYear != null && <span>{detail.releaseYear} г.</span>}
            </div>
            {detail.description && (
              <p style={{ margin: "0 0 1rem", lineHeight: 1.5, color: "var(--muted)" }}>
                {detail.description}
              </p>
            )}
            <div className="price" style={{ marginBottom: "0.5rem" }}>
              {formatPrice(detail.price)}
            </div>
            <div className="stock">Остаток на складе: {detail.stockQuantity}</div>
            <div className="form-actions" style={{ marginTop: "1.25rem" }}>
              <button type="button" className="btn btn-primary" onClick={() => setDetail(null)}>
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {gameModal && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) setGameModal(null);
          }}
        >
          <div className="modal wide" role="dialog">
            <h2>{gameModal.mode === "create" ? "Новая игра" : "Редактирование"}</h2>
            <form onSubmit={onSaveGame}>
              <div className="form-group">
                <label htmlFor="t">Название</label>
                <input
                  id="t"
                  value={gameModal.form.title}
                  onChange={(e) =>
                    setGameModal({
                      ...gameModal,
                      form: { ...gameModal.form, title: e.target.value },
                    })
                  }
                  required
                  maxLength={200}
                />
              </div>
              <div className="form-group">
                <label htmlFor="d">Описание</label>
                <textarea
                  id="d"
                  rows={3}
                  value={gameModal.form.description}
                  onChange={(e) =>
                    setGameModal({
                      ...gameModal,
                      form: { ...gameModal.form, description: e.target.value },
                    })
                  }
                  maxLength={2000}
                />
              </div>
              <div className="form-group">
                <label htmlFor="pr">Цена (₽)</label>
                <input
                  id="pr"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={gameModal.form.price}
                  onChange={(e) =>
                    setGameModal({
                      ...gameModal,
                      form: { ...gameModal.form, price: e.target.value },
                    })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="gr">Жанр</label>
                <input
                  id="gr"
                  value={gameModal.form.genre}
                  onChange={(e) =>
                    setGameModal({
                      ...gameModal,
                      form: { ...gameModal.form, genre: e.target.value },
                    })
                  }
                  maxLength={64}
                />
              </div>
              <div className="form-group">
                <label htmlFor="y">Год релиза</label>
                <input
                  id="y"
                  type="number"
                  min={1970}
                  max={2100}
                  value={gameModal.form.releaseYear}
                  onChange={(e) =>
                    setGameModal({
                      ...gameModal,
                      form: { ...gameModal.form, releaseYear: e.target.value },
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label htmlFor="st">Количество</label>
                <input
                  id="st"
                  type="number"
                  min={0}
                  value={gameModal.form.stockQuantity}
                  onChange={(e) =>
                    setGameModal({
                      ...gameModal,
                      form: { ...gameModal.form, stockQuantity: e.target.value },
                    })
                  }
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={authBusy}>
                  Сохранить
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setGameModal(null)}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
