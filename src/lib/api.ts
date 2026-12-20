import type { AdminUser } from "@/lib/contract";

interface CacheItem<T> {
  data: T;
  timestamp: number;
}

const CACHE_TTL = 60 * 1000; // 1 minute
const cache: Record<string, CacheItem<unknown>> = {};

export async function fetchWithCache<T>(url: string): Promise<T> {
  const now = Date.now();
  const cached = cache[url];

  if (cached && (now - cached.timestamp < CACHE_TTL)) {
    return cached.data as T;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }
  
  const data = await response.json();
  
  // Store in cache
  cache[url] = {
    data,
    timestamp: now
  };

  return data;
}

export function prefetch(url: string) {
  fetchWithCache(url).catch(() => {
    // Silently fail prefetch
  });
}


/* ---------- admin ---------- */
// The admin keeps its signed session token in localStorage ("adminToken") and sends it as
// `Authorization: Bearer <token>`. POST /api/admin/login { email, password } returns
// { success, token, expiresAt, admin }.


const TOKEN_KEY = "adminToken";
const USER_KEY = "adminUser";

export const adminToken = () => localStorage.getItem(TOKEN_KEY) ?? "";

export function adminUser(): AdminUser | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? "null") as AdminUser | null;
  } catch {
    return null;
  }
}

export function setAdminSession(token: string, user?: AdminUser) {
  localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function adminLogin(email: string, password: string): Promise<AdminUser> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const r = await res.json().catch(() => ({}));
  if (!res.ok || !r.success) throw new Error(r.error || r.message || `Chyba ${res.status}`);
  setAdminSession(r.token, r.admin);
  return r.admin as AdminUser;
}

/** Call an /api/admin endpoint; returns `data`. A 401 clears the session and opens the login page. */
export async function adminApi<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: { Authorization: `Bearer ${adminToken()}`, ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}) },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  if (res.status === 401) {
    clearAdminSession();
    window.location.href = "/admin/login";
    throw new Error("Přihlášení vypršelo.");
  }
  const r = await res.json().catch(() => ({}));
  if (!res.ok || !r.success) throw new Error(r.error || r.message || `Chyba ${res.status}`);
  return r.data as T;
}

/** Upload images to R2; returns their /api/images/... URLs. */
export async function uploadAdminImages(files: FileList | File[]): Promise<string[]> {
  const form = new FormData();
  for (const f of Array.from(files)) form.append("files", f);
  const data = await adminApi<{ url: string }[]>("/upload/images", "POST", form);
  return data.map((d) => d.url);
}
