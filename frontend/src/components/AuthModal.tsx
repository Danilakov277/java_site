import type { FormEvent } from "react";

type Props = {
  authMode: "login" | "register";
  authOpen: boolean;
  authUser: string;
  authEmail: string;
  authPass: string;
  authBusy: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onToggleMode: () => void;
  setAuthUser: (value: string) => void;
  setAuthEmail: (value: string) => void;
  setAuthPass: (value: string) => void;
};

export default function AuthModal(props: Props) {
  const {
    authMode,
    authOpen,
    authUser,
    authEmail,
    authPass,
    authBusy,
    onClose,
    onSubmit,
    onToggleMode,
    setAuthUser,
    setAuthEmail,
    setAuthPass,
  } = props;

  if (!authOpen) {
    return null;
  }

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-labelledby="auth-title">
        <h2 id="auth-title">{authMode === "login" ? "Вход" : "Регистрация"}</h2>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="auth-user">Логин</label>
            <input
              id="auth-user"
              value={authUser}
              onChange={(event) => setAuthUser(event.target.value)}
              autoComplete="username"
              required
              minLength={3}
            />
          </div>
          {authMode === "register" && (
            <div className="form-group">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                value={authEmail}
                onChange={(event) => setAuthEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="auth-password">Пароль</label>
            <input
              id="auth-password"
              type="password"
              value={authPass}
              onChange={(event) => setAuthPass(event.target.value)}
              autoComplete={authMode === "login" ? "current-password" : "new-password"}
              required
              minLength={6}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={authBusy}>
              {authBusy
                ? "Подождите..."
                : authMode === "login"
                  ? "Войти"
                  : "Создать аккаунт"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onToggleMode}>
              {authMode === "login" ? "Нет аккаунта?" : "Уже есть аккаунт"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
