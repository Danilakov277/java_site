import type { ChangeEvent, FormEvent } from "react";
import type { GameForm } from "../types";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  form: GameForm;
  gameBusy: boolean;
  imageBusy: boolean;
  imageFileName: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onFieldChange: <K extends keyof GameForm>(field: K, value: GameForm[K]) => void;
  onImageSelect: (event: ChangeEvent<HTMLInputElement>) => void;
  onClearImage: () => void;
};

export default function GameModal({
  open,
  mode,
  form,
  gameBusy,
  imageBusy,
  imageFileName,
  onClose,
  onSubmit,
  onFieldChange,
  onImageSelect,
  onClearImage,
}: Props) {
  if (!open) {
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
      <div className="modal wide" role="dialog" aria-labelledby="game-modal-title">
        <h2 id="game-modal-title">{mode === "create" ? "Новая игра" : "Редактирование"}</h2>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="game-title">Название</label>
            <input
              id="game-title"
              value={form.title}
              onChange={(event) => onFieldChange("title", event.target.value)}
              required
              maxLength={200}
            />
          </div>

          <div className="form-group">
            <label htmlFor="game-image-file">Фото с компьютера</label>
            <input
              id="game-image-file"
              className="file-input"
              type="file"
              accept="image/*,.svg"
              onChange={onImageSelect}
              disabled={imageBusy}
            />
            <div className="field-help">
              Файл загружается сразу после выбора и прикрепляется к игре.
            </div>
            {imageBusy && <div className="field-help">Загрузка фото...</div>}
            {imageFileName && !imageBusy && (
              <div className="field-help">
                Загружен файл: <code>{imageFileName}</code>
              </div>
            )}
            {form.imageUrl && (
              <div className="form-image-preview">
                <img src={form.imageUrl} alt="Предпросмотр обложки" loading="lazy" />
              </div>
            )}
            {form.imageUrl && (
              <button type="button" className="btn btn-ghost inline-remove" onClick={onClearImage}>
                Убрать фото
              </button>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="game-description">Описание</label>
            <textarea
              id="game-description"
              rows={3}
              value={form.description}
              onChange={(event) => onFieldChange("description", event.target.value)}
              maxLength={2000}
            />
          </div>

          <div className="form-group">
            <label htmlFor="game-price">Цена (₽)</label>
            <input
              id="game-price"
              type="number"
              step="0.01"
              min="0.01"
              value={form.price}
              onChange={(event) => onFieldChange("price", event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="game-genre">Жанр</label>
            <input
              id="game-genre"
              value={form.genre}
              onChange={(event) => onFieldChange("genre", event.target.value)}
              maxLength={64}
            />
          </div>

          <div className="form-group">
            <label htmlFor="game-year">Год релиза</label>
            <input
              id="game-year"
              type="number"
              min={1970}
              max={2100}
              value={form.releaseYear}
              onChange={(event) => onFieldChange("releaseYear", event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="game-stock">Количество</label>
            <input
              id="game-stock"
              type="number"
              min={0}
              value={form.stockQuantity}
              onChange={(event) => onFieldChange("stockQuantity", event.target.value)}
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={gameBusy || imageBusy}
            >
              {gameBusy ? "Сохраняем..." : "Сохранить"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
