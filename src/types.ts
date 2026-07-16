// ─── Domain Models ───────────────────────────────────────────────────────────

export interface User {
  id: string;
  username: string;
  displayName: string;
  role: 'user' | 'admin';
  email?: string | null;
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
  locationUrl?: string;
  userId?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface RegisterPendingResponse {
  message: string;
  email: string;
  requiresVerification: true;
}

export interface MessageResponse {
  message: string;
}

// ─── UI Types ────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'default';

export type ViewType = 'dataView' | 'formView' | 'detailView';

export type AuthTab = 'login' | 'register';

// ─── Shared Constants ────────────────────────────────────────────────────────

export const PET_TYPE_OPTIONS = ['สุนัข', 'แมว', 'นก', 'อื่นๆ'] as const;

export const FILTER_TABS = [
  { id: 'all',   label: 'ทั้งหมด', emoji: '✨' },
  { id: 'สุนัข', label: 'สุนัข',   emoji: '🐶' },
  { id: 'แมว',   label: 'แมว',     emoji: '🐱' },
  { id: 'นก',    label: 'นก',      emoji: '🦜' },
  { id: 'อื่นๆ', label: 'อื่นๆ',   emoji: '🐹' },
] as const;
