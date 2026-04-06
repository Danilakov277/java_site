import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { AuthPayload, CartEntry, Game, GameForm } from "./types";
import {
  checkout,
  clearAuth,
  createGame,
  deleteGame,
  fetchGames,
  loadAuth,
  login,
  register,
  saveAuth,
  updateGame,
  uploadGameImage,
} from "./api";
import AdminView from "./components/AdminView";
import AuthModal from "./components/AuthModal";
import CartModal from "./components/CartModal";
import CatalogView from "./components/CatalogView";
import DetailModal from "./components/DetailModal";
import GameModal from "./components/GameModal";

type Tab = "catalog" | "admin";
type AuthMode = "login" | "register";
type GameModalState = { mode: "create" | "edit"; form: GameForm; id?: number } | null;

const CART_KEY = "gamestore_cart";
const emptyForm: GameForm = {
  title: "",
  description: "",
  price: "",
  genre: "",
  releaseYear: "",
  imageUrl: "",
  stockQuantity: "0",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);
}

function loadCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartEntry[]) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item) => item.quantity > 0 && typeof item.gameId === "number")
      : [];
  } catch {
    return [];
  }
}

function saveCart(cart: CartEntry[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function gameToForm(game: Game): GameForm {
  return {
    title: game.title,
    description: game.description ?? "",
    price: String(game.price),
    genre: game.genre ?? "",
    releaseYear: game.releaseYear != null ? String(game.releaseYear) : "",
    imageUrl: game.imageUrl ?? "",
    stockQuantity: String(game.stockQuantity),
  };
}

function buildGamePayload(form: GameForm): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    title: form.title.trim(),
    description: form.description.trim() || null,
    price: Number(form.price.replace(",", ".")),
    genre: form.genre.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    stockQuantity: Number(form.stockQuantity),
  };
  if (form.releaseYear.trim()) payload.releaseYear = Number(form.releaseYear);
  return payload;
}

function normalizeCart(items: CartEntry[], games: Game[]) {
  const byId = new Map(games.map((game) => [game.id, game]));
  return items.flatMap((item) => {
    const game = byId.get(item.gameId);
    if (!game || game.stockQuantity <= 0) return [];
    return [{ gameId: item.gameId, quantity: Math.min(item.quantity, game.stockQuantity) }];
  });
}

export default function AppPage() {
  const [auth, setAuth] = useState<AuthPayload | null>(() => loadAuth());
  const [tab, setTab] = useState<Tab>("catalog");
  const [games, setGames] = useState<Game[]>([]);
  const [cart, setCart] = useState<CartEntry[]>(() => loadCart());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [detail, setDetail] = useState<Game | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authUser, setAuthUser] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [gameBusy, setGameBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageFileName, setImageFileName] = useState("");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [gameModal, setGameModal] = useState<GameModalState>(null);

  const refreshGames = useCallback(async () => {
    setError(null);
    try {
      setGames(await fetchGames());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить игры");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshGames();
  }, [refreshGames]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    if (tab === "admin" && auth?.role !== "ADMIN") setTab("catalog");
  }, [auth, tab]);

  useEffect(() => {
    if (!loading) setCart((current) => normalizeCart(current, games));
  }, [games, loading]);

  const cartItems = cart.flatMap((item) => {
    const game = games.find((entry) => entry.id === item.gameId);
    return game ? [{ game, quantity: item.quantity, lineTotal: game.price * item.quantity }] : [];
  });
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);

  function openAuthModal(mode: AuthMode) {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  function resetAuthFields() {
    setAuthUser("");
    setAuthEmail("");
    setAuthPass("");
  }

  function persistAuth(nextAuth: AuthPayload) {
    saveAuth(nextAuth);
    setAuth(nextAuth);
    setAuthOpen(false);
    resetAuthFields();
  }

  function updateGameForm<K extends keyof GameForm>(field: K, value: GameForm[K]) {
    setGameModal((current) =>
      current ? { ...current, form: { ...current.form, [field]: value } } : current
    );
  }

  async function onSelectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageBusy(true);
    setError(null);
    try {
      const uploaded = await uploadGameImage(file);
      updateGameForm("imageUrl", uploaded.url);
      setImageFileName(file.name);
      setNotice(`Фото загружено: ${file.name}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить фото");
    } finally {
      setImageBusy(false);
    }
  }

  async function onSubmitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthBusy(true);
    setError(null);
    setNotice(null);
    try {
      const nextAuth =
        authMode === "login"
          ? await login(authUser, authPass)
          : await register(authUser, authEmail, authPass);
      persistAuth(nextAuth);
      setNotice(authMode === "login" ? `Вы вошли как ${nextAuth.username}` : `Аккаунт создан: ${nextAuth.username}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка авторизации");
    } finally {
      setAuthBusy(false);
    }
  }

  async function onSaveGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gameModal) return;
    setGameBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = buildGamePayload(gameModal.form);
      if (gameModal.mode === "create") {
        await createGame(payload);
        setNotice("Игра добавлена");
      } else if (gameModal.id != null) {
        await updateGame(gameModal.id, payload);
        setNotice("Игра обновлена");
      }
      setGameModal(null);
      setImageFileName("");
      await refreshGames();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setGameBusy(false);
    }
  }

  async function onCheckout() {
    if (cartItems.length === 0) return;
    if (!auth) {
      setError("Чтобы оформить заказ, сначала войдите в аккаунт");
      setNotice(null);
      openAuthModal("login");
      return;
    }
    setCheckoutBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await checkout(cart.map((item) => ({ gameId: item.gameId, quantity: item.quantity })));
      setCart([]);
      setCartOpen(false);
      setDetail(null);
      setNotice(`Покупка оформлена. Позиций: ${result.items.length}, сумма: ${formatPrice(result.total)}`);
      await refreshGames();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось оформить заказ");
    } finally {
      setCheckoutBusy(false);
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
          <button type="button" className="btn btn-ghost cart-toggle" onClick={() => setCartOpen(true)}>
            Корзина
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          {auth ? (
            <>
              <div className="pill"><strong>{auth.username}</strong> · {auth.role}</div>
              {auth.role === "ADMIN" && <button type="button" className="btn btn-ghost" onClick={() => setTab("admin")}>Админ</button>}
              <button type="button" className="btn btn-ghost" onClick={() => setTab("catalog")}>Каталог</button>
              <button type="button" className="btn btn-ghost" onClick={() => { clearAuth(); setAuth(null); setTab("catalog"); }}>Выйти</button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary" onClick={() => openAuthModal("login")}>Войти</button>
              <button type="button" className="btn btn-ghost" onClick={() => openAuthModal("register")}>Регистрация</button>
            </>
          )}
        </div>
      </header>

      {error && <div className="alert" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      <nav className="tabs">
        <button type="button" className={tab === "catalog" ? "active" : ""} onClick={() => setTab("catalog")}>Каталог</button>
        {auth?.role === "ADMIN" && <button type="button" className={tab === "admin" ? "active" : ""} onClick={() => setTab("admin")}>Управление</button>}
      </nav>

      {tab === "catalog" && <CatalogView games={games} loading={loading} formatPrice={formatPrice} onDetails={setDetail} onAddToCart={(game) => {
        if (game.stockQuantity <= 0) { setError("Этой игры сейчас нет в наличии"); setNotice(null); return; }
        setError(null);
        setNotice(`Добавлено в корзину: ${game.title}`);
        setCart((current) => {
          const existing = current.find((item) => item.gameId === game.id);
          return existing
            ? current.map((item) => item.gameId === game.id ? { ...item, quantity: Math.min(item.quantity + 1, game.stockQuantity) } : item)
            : [...current, { gameId: game.id, quantity: 1 }];
        });
      }} />}

      {tab === "admin" && auth?.role === "ADMIN" && <AdminView games={games} formatPrice={formatPrice} onCreate={() => { setImageFileName(""); setGameModal({ mode: "create", form: { ...emptyForm } }); }} onEdit={(game) => { setImageFileName(""); setGameModal({ mode: "edit", id: game.id, form: gameToForm(game) }); }} onDelete={(id) => { void (async () => {
        if (!window.confirm("Удалить игру?")) return;
        setError(null);
        setNotice(null);
        try {
          await deleteGame(id);
          setNotice("Игра удалена");
          setCart((current) => current.filter((item) => item.gameId !== id));
          await refreshGames();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Не удалось удалить игру");
        }
      })(); }} />}

      <AuthModal authMode={authMode} authOpen={authOpen} authUser={authUser} authEmail={authEmail} authPass={authPass} authBusy={authBusy} onClose={() => setAuthOpen(false)} onSubmit={onSubmitAuth} onToggleMode={() => setAuthMode(authMode === "login" ? "register" : "login")} setAuthUser={setAuthUser} setAuthEmail={setAuthEmail} setAuthPass={setAuthPass} />
      <DetailModal detail={detail} formatPrice={formatPrice} onAddToCart={(game) => {
        if (game.stockQuantity <= 0) return;
        setError(null);
        setNotice(`Добавлено в корзину: ${game.title}`);
        setCart((current) => {
          const existing = current.find((item) => item.gameId === game.id);
          return existing
            ? current.map((item) => item.gameId === game.id ? { ...item, quantity: Math.min(item.quantity + 1, game.stockQuantity) } : item)
            : [...current, { gameId: game.id, quantity: 1 }];
        });
      }} onClose={() => setDetail(null)} />
      <CartModal auth={auth} cartOpen={cartOpen} cartItems={cartItems} cartCount={cartCount} cartTotal={cartTotal} checkoutBusy={checkoutBusy} formatPrice={formatPrice} onClose={() => setCartOpen(false)} onCheckout={() => void onCheckout()} onClearCart={() => setCart([])} onRemoveItem={(gameId) => setCart((current) => current.filter((item) => item.gameId !== gameId))} onUpdateQuantity={(gameId, quantity) => {
        const game = games.find((entry) => entry.id === gameId);
        if (!game || quantity <= 0) { setCart((current) => current.filter((item) => item.gameId !== gameId)); return; }
        setCart((current) => current.map((item) => item.gameId === gameId ? { ...item, quantity: Math.min(quantity, game.stockQuantity) } : item));
      }} />
      <GameModal open={gameModal != null} mode={gameModal?.mode ?? "create"} form={gameModal?.form ?? emptyForm} gameBusy={gameBusy} imageBusy={imageBusy} imageFileName={imageFileName} onClose={() => { setGameModal(null); setImageFileName(""); }} onSubmit={onSaveGame} onFieldChange={updateGameForm} onImageSelect={(event) => void onSelectImage(event)} onClearImage={() => { updateGameForm("imageUrl", ""); setImageFileName(""); }} />
    </div>
  );
}
