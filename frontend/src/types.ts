export type Role = "USER" | "ADMIN";

export interface AuthPayload {
  token: string;
  username: string;
  role: Role;
}

export interface Game {
  id: number;
  title: string;
  description?: string | null;
  price: number;
  genre?: string | null;
  releaseYear?: number | null;
  stockQuantity: number;
}

export interface GameForm {
  title: string;
  description: string;
  price: string;
  genre: string;
  releaseYear: string;
  stockQuantity: string;
}
