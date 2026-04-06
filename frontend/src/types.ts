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
  imageUrl?: string | null;
  stockQuantity: number;
}

export interface GameForm {
  title: string;
  description: string;
  price: string;
  genre: string;
  releaseYear: string;
  imageUrl: string;
  stockQuantity: string;
}

export interface CartEntry {
  gameId: number;
  quantity: number;
}

export interface CheckoutPayloadItem {
  gameId: number;
  quantity: number;
}

export interface CheckoutItem {
  gameId: number;
  title: string;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  stockLeft: number;
}

export interface CheckoutResponse {
  items: CheckoutItem[];
  total: number;
}

export interface UploadResponse {
  fileName: string;
  url: string;
}
