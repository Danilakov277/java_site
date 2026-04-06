import type { Game } from "../types";
import GameImage from "./GameImage";

type Props = {
  games: Game[];
  loading: boolean;
  formatPrice: (value: number) => string;
  onDetails: (game: Game) => void;
  onAddToCart: (game: Game) => void;
};

export default function CatalogView({
  games,
  loading,
  formatPrice,
  onDetails,
  onAddToCart,
}: Props) {
  if (loading) {
    return <p className="empty">Загрузка...</p>;
  }

  if (games.length === 0) {
    return <p className="empty">Пока нет игр. Администратор может добавить первые позиции.</p>;
  }

  return (
    <div className="grid">
      {games.map((game) => (
        <article key={game.id} className="card">
          <GameImage game={game} className="card-image" />
          <h3>{game.title}</h3>
          <div className="card-meta">
            {game.genre && <span>{game.genre}</span>}
            {game.releaseYear != null && <span>{game.releaseYear}</span>}
          </div>
          {game.description && (
            <p className="card-description">
              {game.description.length > 120
                ? `${game.description.slice(0, 120)}...`
                : game.description}
            </p>
          )}
          <div className="price">{formatPrice(game.price)}</div>
          <div className="stock">В наличии: {game.stockQuantity}</div>
          <div className="card-actions">
            <button type="button" className="btn btn-ghost" onClick={() => onDetails(game)}>
              Подробнее
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={game.stockQuantity <= 0}
            onClick={() => onAddToCart(game)}
          >
            Купить
          </button>
        </article>
      ))}
    </div>
  );
}
