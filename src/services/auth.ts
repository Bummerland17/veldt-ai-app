/**
 * Auth Service
 * Google OAuth via backend redirect flow.
 * Tokens are stored server-side; the app just gets a session cookie.
 */

import axios from 'axios';
import type { AuthState } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function getAuthState(): Promise<AuthState> {
  try {
    const { data } = await axios.get(`${API_BASE}/auth/me`, { withCredentials: true });
    return {
      isAuthenticated: true,
      accessToken: null, // stays server-side
      refreshToken: null,
      userEmail: data.email,
      userName: data.name,
      userAvatar: data.picture,
      expiresAt: data.expiresAt,
    };
  } catch {
    return {
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      userEmail: null,
      userName: null,
      userAvatar: null,
      expiresAt: null,
    };
  }
}

export function getOAuthUrl(): string {
  return `${API_BASE}/auth/google`;
}

export async function logout(): Promise<void> {
  await axios.post(`${API_BASE}/auth/logout`, {}, { withCredentials: true });
}
