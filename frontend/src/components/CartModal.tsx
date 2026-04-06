import type { Game } from "../types";
import GameImage from "./GameImage";

type CartItem = {
  game: Game;
  quantity: number;
  lineTotal: number;
};

type Props = {
  auth: { username: string; role: string } | null;
  cartOpen: boolean;
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  checkoutBusy: boolean;
  formatPrice: (value: number) => string;
  onClose: () => void;
  onCheckout: () => void;
  onClearCart: () => void;
  onRemoveItem: (gameId: number) => void;
  onUpdateQuantity: (gameId: number, quantity: number) => void;
};

export default function CartModal({
  auth,
  cartOpen,
  cartItems,
  cartCount,
  cartTotal,
  checkoutBusy,
  formatPrice,
  onClose,
  onCheckout,
  onClearCart,
  onRemoveItem,
  onUpdateQuantity,
}: Props) {
  if (!cartOpen) {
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
      <div className="modal wide cart-modal" role="dialog" aria-labelledby="cart-title">
        <h2 id="cart-title">Корзина</h2>
        {cartItems.length === 0 ? (
          <p className="empty empty-compact">Корзина пока пуста.</p>
        ) : (
          <>
            <div className="cart-list">
              {cartItems.map((item) => (
                <div key={item.game.id} className="cart-item">
                  <GameImage game={item.game} className="cart-image" />
                  <div className="cart-item-main">
                    <strong>{item.game.title}</strong>
                    <div className="card-meta">
                      {item.game.genre && <span>{item.game.genre}</span>}
                      <span>На складе: {item.game.stockQuantity}</span>
                    </div>
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => onUpdateQuantity(item.game.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={item.quantity >= item.game.stockQuantity}
                        onClick={() => onUpdateQuantity(item.game.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-side">
                    <div className="price cart-line-total">{formatPrice(item.lineTotal)}</div>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => onRemoveItem(item.game.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Товаров:</span>
                <strong>{cartCount}</strong>
              </div>
              <div className="cart-summary-row">
                <span>Итого:</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>
              {!auth && (
                <p className="hint">Для оформления заказа нужно войти в аккаунт.</p>
              )}
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={checkoutBusy || cartItems.length === 0}
                  onClick={onCheckout}
                >
                  {checkoutBusy
                    ? "Оформляем..."
                    : auth
                      ? "Оформить заказ"
                      : "Войти и купить"}
                </button>
                <button type="button" className="btn btn-ghost" onClick={onClearCart}>
                  Очистить
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
