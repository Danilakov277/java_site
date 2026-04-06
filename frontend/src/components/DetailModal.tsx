import type { Game } from "../types";
import GameImage from "./GameImage";

type Props = {
  detail: Game | null;
  formatPrice: (value: number) => string;
  onAddToCart: (game: Game) => void;
  onClose: () => void;
};

export default function DetailModal({
  detail,
  formatPrice,
  onAddToCart,
  onClose,
}: Props) {
  if (!detail) {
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
      <div className="modal wide" role="dialog" aria-labelledby="detail-title">
        <GameImage game={detail} className="detail-image" />
        <h2 id="detail-title">{detail.title}</h2>
        <div className="card-meta" style={{ marginBottom: "0.75rem" }}>
          {detail.genre && <span>{detail.genre}</span>}
          {detail.releaseYear != null && <span>{detail.releaseYear} г.</span>}
        </div>
        {detail.description && <p className="detail-description">{detail.description}</p>}
        <div className="price" style={{ marginBottom: "0.5rem" }}>
          {formatPrice(detail.price)}
        </div>
        <div className="stock">Остаток на складе: {detail.stockQuantity}</div>
        <div className="form-actions" style={{ marginTop: "1.25rem" }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={detail.stockQuantity <= 0}
            onClick={() => onAddToCart(detail)}
          >
            Купить
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
