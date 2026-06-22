export type { User, Pet, AuthResponse } from '../types';

// ─── Base URL ────────────────────────────────────────────────────────────────

export const API_BASE =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3001'
    : 'https://pet-community-gek4.onrender.com';

// ─── Auth helpers ─────────────────────────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem('pet_token');
}

export function getUser(): import('../types').User | null {
  try {
    return JSON.parse(localStorage.getItem('pet_user') || 'null');
  } catch {
    return null;
  }
}

export function saveAuth(data: import('../types').AuthResponse): void {
  localStorage.setItem('pet_token', data.access_token);
  localStorage.setItem('pet_user', JSON.stringify(data.user));
}

export function clearAuth(): void {
  localStorage.removeItem('pet_token');
  localStorage.removeItem('pet_user');
}

/**
 * Checks if the target path/URL is on the same origin as the API_BASE.
 * This prevents leaking JWT tokens to third-party endpoints.
 */
function isSameOrigin(path: string): boolean {
  if (path.startsWith('/') || path.startsWith('./') || path.startsWith('../')) {
    return true;
  }
  try {
    const targetUrl = new URL(path, API_BASE);
    const baseUrl = new URL(API_BASE);
    return targetUrl.origin === baseUrl.origin;
  } catch {
    return false;
  }
}

function authHeaders(path: string): Record<string, string> {
  // Only attach authorization header if target endpoint is on the same origin (secure)
  if (!isSameOrigin(path)) {
    return {};
  }
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Error helper ─────────────────────────────────────────────────────────────

export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'เกิดข้อผิดพลาด';
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

export async function apiCall<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    // Enforce preflight check to defend against basic CSRF
    'X-Requested-With': 'XMLHttpRequest',
    ...authHeaders(path),
    ...(options.headers as Record<string, string> || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // Handle unauthorized / expired tokens by clearing local session automatically
  if (res.status === 401) {
    clearAuth();
    // Dispatch a custom event to notify App.tsx if it wants to respond to session expiry
    window.dispatchEvent(new CustomEvent('auth_session_expired'));
    throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
  }

  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    // body.message may be a string or an array of strings (class-validator)
    const rawMsg = body?.message;
    const msg = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : typeof rawMsg === 'string'
        ? rawMsg
        : `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return body as T;
}
