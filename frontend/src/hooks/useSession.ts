import { useState, useEffect, useCallback } from 'react';
import type { AuthSession } from '../types/ecora';
import { authService } from '../services/authService';

export function useSession() {
  const [session, setSession] = useState<AuthSession | null>(() =>
    authService.getCurrentSession(),
  );
  const [loading, setLoading] = useState<boolean>(!session);

  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      if (active) {
        setSession(authService.getCurrentSession());
      }
    };

    window.addEventListener('ecora:session-changed', syncFromStorage);

    if (!authService.getCurrentSession()) {
      authService
        .initSession()
        .then((s) => {
          if (active) setSession(s);
        })
        .catch(() => {
          // Backend might be offline initially; handled gracefully on demand
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
      window.removeEventListener('ecora:session-changed', syncFromStorage);
    };
  }, []);

  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      displayName?: string;
    }) => {
      const updated = await authService.registerAccount(payload);
      setSession(updated);
      return updated;
    },
    [],
  );

  const login = useCallback(
    async (payload: { email: string; password: string }) => {
      const updated = await authService.login(payload);
      setSession(updated);
      return updated;
    },
    [],
  );

  const logout = useCallback(async () => {
    const guest = await authService.logoutToGuest();
    setSession(guest);
    return guest;
  }, []);

  return {
    session,
    user: session?.user ?? null,
    loading,
    register,
    login,
    logout,
  };
}
