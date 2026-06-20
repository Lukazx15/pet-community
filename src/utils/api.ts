export interface User {
  id: string;
  username: string;
  displayName: string;
  role: 'user' | 'admin';
}

export interface Pet {
  id: string;
  petName: string;
  petType: string;
  ownerName: string;
  zone: string;
  phone: string;
  description?: string;
  imageUrl?: string;
  userId?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3001'
  : 'https://pet-community-gek4.onrender.com';

export function getToken(): string | null {
  return localStorage.getItem('pet_token');
}

export function getUser(): User | null {
  try {
    return JSON.parse(localStorage.getItem('pet_user') || 'null');
  } catch {
    return null;
  }
}

export function saveAuth(data: AuthResponse): void {
  localStorage.setItem('pet_token', data.access_token);
  localStorage.setItem('pet_user', JSON.stringify(data.user));
}

export function clearAuth(): void {
  localStorage.removeItem('pet_token');
  localStorage.removeItem('pet_user');
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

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
    const msg =
      body?.message ??
      (Array.isArray(body?.message) ? body.message.join(', ') : null) ??
      `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }

  return body as T;
}
