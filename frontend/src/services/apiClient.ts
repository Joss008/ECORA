import type { AuthSession } from '../types/ecora';

const SESSION_STORAGE_KEY = 'ecora_auth_session_v1';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'
).replace(/\/$/, '');

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.accessToken || !parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setStoredSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent('ecora:session-changed'));
}

let pendingGuestBootstrap: Promise<AuthSession> | null = null;

export async function ensureGuestOrStoredSession(): Promise<AuthSession> {
  const existing = getStoredSession();
  if (existing) return existing;

  if (!pendingGuestBootstrap) {
    pendingGuestBootstrap = (async () => {
      const response = await fetch(`${API_BASE_URL}/auth/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new ApiError(
          'No fue posible inicializar la sesión con el servidor.',
          response.status,
        );
      }

      const session = (await response.json()) as AuthSession;
      setStoredSession(session);
      return session;
    })().finally(() => {
      pendingGuestBootstrap = null;
    });
  }

  return pendingGuestBootstrap;
}

interface RequestOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
  requiresAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { requiresAuth = true, headers = {}, body, ...rest } = options;
  const finalHeaders: Record<string, string> = { ...headers };

  if (!(body instanceof FormData) && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (requiresAuth) {
    const session = await ensureGuestOrStoredSession();
    finalHeaders['Authorization'] = `Bearer ${session.accessToken}`;
  }

  const execute = async () => {
    try {
      return await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: finalHeaders,
        body,
      });
    } catch {
      throw new ApiError(
        'Error de tráfico de red o conexión con el servidor. Verifica tu conexión e inténtalo de nuevo.',
        0,
      );
    }
  };

  let response = await execute();

  // If stored JWT expired or DB was reset, seamlessly renew a Guest session once
  if (response.status === 401 && requiresAuth) {
    setStoredSession(null);
    const fresh = await ensureGuestOrStoredSession();
    finalHeaders['Authorization'] = `Bearer ${fresh.accessToken}`;
    response = await execute();
  }

  if (!response.ok) {
    let errorMessage =
      'Ocurrió un inconveniente temporal al procesar tu solicitud. Inténtalo de nuevo en unos segundos.';
    try {
      const errBody = await response.json();
      if (typeof errBody?.message === 'string') {
        errorMessage = errBody.message;
      } else if (Array.isArray(errBody?.message)) {
        errorMessage = errBody.message.join('. ');
      }
    } catch {
      // Keep fallback friendly message
    }
    throw new ApiError(errorMessage, response.status);
  }

  return (await response.json()) as T;
}

export function resolveImageUrl(imageUrl: string): string {
  if (!imageUrl) return '';
  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://') ||
    imageUrl.startsWith('data:')
  ) {
    return imageUrl;
  }
  const normalizedPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  return `${BACKEND_ORIGIN}${normalizedPath}`;
}
