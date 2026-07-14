import { AuthResponse, apiCall } from '../../utils/api';

export class AuthRepository {
  static async login(body: any) {
    return apiCall<AuthResponse>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  static async register(body: any) {
    return apiCall<AuthResponse>('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  static async resetPassword(body: any) {
    return apiCall<{ message: string }>('/auth/reset-password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }
}
