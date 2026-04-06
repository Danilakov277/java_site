import type { Game } from "../types";

type Props = {
  game: Pick<Game, "title" | "imageUrl">;
  className: string;
};

export default function GameImage({ game, className }: Props) {
  if (!game.imageUrl) {
    return (
      <div className={`${className} image-fallback`} aria-hidden="true">
        <span>NO IMAGE</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={game.imageUrl}
      alt={game.title}
      loading="lazy"
    />
  );
}
