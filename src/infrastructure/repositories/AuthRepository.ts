import {
  AuthResponse,
  RegisterPendingResponse,
  MessageResponse,
} from '../../types';
import { apiCall } from '../../utils/api';

export class AuthRepository {
  static async login(body: { username: string; password: string }) {
    return apiCall<AuthResponse>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  static async register(body: {
    username: string;
    email: string;
    password: string;
    displayName: string;
  }) {
    return apiCall<RegisterPendingResponse>('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  static async verifyEmail(token: string) {
    return apiCall<MessageResponse>('/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
  }

  static async resendVerification(email: string) {
    return apiCall<MessageResponse>('/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
  }

  static async resetPassword(body: { username: string; newPassword: string }) {
    return apiCall<MessageResponse>('/auth/reset-password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }
}
