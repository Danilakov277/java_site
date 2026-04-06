import type {
  AuthPayload,
  CheckoutPayloadItem,
  CheckoutResponse,
  Game,
  UploadResponse,
} from "./types";

const AUTH_KEY = "gamestore_auth";
const API_BASE = import.meta.env.VITE_API_BASE ?? "";

export function loadAuth(): AuthPayload | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthPayload;
  } catch {
    return null;
  }
}

export function saveAuth(auth: AuthPayload) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}

async function parseError(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: string; message?: string };
    if (j.error) return j.error;
    if (j.message) return j.message;
  } catch {
    /* ignore */
  }
  return res.statusText || "Ошибка запроса";
}

export async function api<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const auth = loadAuth();
  const headers = new Headers(init?.headers);
  const isFormData = init?.body instanceof FormData;
  if (!headers.has("Content-Type") && init?.body && !isFormData) {
    headers.set("Content-Type", "application/json");
  }
  if (auth?.token) {
    headers.set("Authorization", `Bearer ${auth.token}`);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export function fetchGames() {
  return api<Game[]>("/api/games");
}

export function fetchGame(id: number) {
  return api<Game>(`/api/games/${id}`);
}

export function login(username: string, password: string) {
  return api<AuthPayload>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function register(
  username: string,
  email: string,
  password: string
) {
  return api<AuthPayload>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
}

export function createGame(body: Record<string, unknown>) {
  return api<Game>("/api/games", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updateGame(id: number, body: Record<string, unknown>) {
  return api<Game>(`/api/games/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function deleteGame(id: number) {
  return api<void>(`/api/games/${id}`, {
    method: "DELETE",
  });
}

export function checkout(items: CheckoutPayloadItem[]) {
  return api<CheckoutResponse>("/api/checkout", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export function uploadGameImage(file: File) {
  const body = new FormData();
  body.append("file", file);
  return api<UploadResponse>("/api/uploads/images", {
    method: "POST",
    body,
  });
}
