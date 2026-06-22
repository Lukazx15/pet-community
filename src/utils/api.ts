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

function authHeaders(): Record<string, string> {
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
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers as Record<string, string> || {}),
    },
  });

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
