import type { AuthSession, UserProfile } from '../types/ecora';
import {
  apiRequest,
  ensureGuestOrStoredSession,
  getStoredSession,
  setStoredSession,
} from './apiClient';

export const authService = {
  async initSession(): Promise<AuthSession> {
    return ensureGuestOrStoredSession();
  },

  getCurrentSession(): AuthSession | null {
    return getStoredSession();
  },

  async registerAccount(payload: {
    email: string;
    password: string;
    displayName?: string;
  }): Promise<AuthSession> {
    const existing = getStoredSession();
    const session = await apiRequest<AuthSession>('/auth/register', {
      method: 'POST',
      requiresAuth: Boolean(existing),
      body: JSON.stringify(payload),
    });
    setStoredSession(session);
    return session;
  },

  async login(payload: {
    email: string;
    password: string;
  }): Promise<AuthSession> {
    const session = await apiRequest<AuthSession>('/auth/login', {
      method: 'POST',
      requiresAuth: false,
      body: JSON.stringify(payload),
    });
    setStoredSession(session);
    return session;
  },

  async fetchProfile(): Promise<UserProfile> {
    return apiRequest<UserProfile>('/users/me', { method: 'GET' });
  },

  async logoutToGuest(): Promise<AuthSession> {
    setStoredSession(null);
    return ensureGuestOrStoredSession();
  },
};
