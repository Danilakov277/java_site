import type { Game } from "../types";
import GameImage from "./GameImage";

type Props = {
  games: Game[];
  formatPrice: (value: number) => string;
  onCreate: () => void;
  onEdit: (game: Game) => void;
  onDelete: (id: number) => void;
};

export default function AdminView({
  games,
  formatPrice,
  onCreate,
  onEdit,
  onDelete,
}: Props) {
  return (
    <>
      <div className="link-row">
        <button type="button" className="btn btn-primary" onClick={onCreate}>
          + Добавить игру
        </button>
        <span className="hint">
          Учетные данные по умолчанию: <code>admin</code> / <code>admin123</code>
        </span>
      </div>

      <div className="admin-table-wrap">
        <table className="admin">
          <thead>
            <tr>
              <th>Фото</th>
              <th>Название</th>
              <th>Цена</th>
              <th>Шт.</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {games.map((game) => (
              <tr key={game.id}>
                <td>
                  <GameImage game={game} className="admin-thumb" />
                </td>
                <td>{game.title}</td>
                <td>{formatPrice(game.price)}</td>
                <td>{game.stockQuantity}</td>
                <td className="t-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => onEdit(game)}>
                    Изменить
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => onDelete(game.id)}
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
  );
}
