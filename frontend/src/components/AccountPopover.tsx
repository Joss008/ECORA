import React, { useState } from 'react';
import { UserCheck, User, LogOut, X } from 'lucide-react';
import type { UserProfile } from '../types/ecora';
import { useTranslation } from '../i18n/I18nContext';

interface AccountPopoverProps {
  user: UserProfile | null;
  onRegister: (payload: {
    email: string;
    password: string;
    displayName?: string;
  }) => Promise<unknown>;
  onLogin: (payload: { email: string; password: string }) => Promise<unknown>;
  onLogout: () => Promise<unknown>;
}

export function AccountPopover({
  user,
  onRegister,
  onLogin,
  onLogout,
}: AccountPopoverProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'register' | 'login'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (tab === 'register') {
        await onRegister({
          email: email.trim(),
          password,
          displayName: displayName.trim() || undefined,
        });
      } else {
        await onLogin({ email: email.trim(), password });
      }
      setOpen(false);
      setEmail('');
      setPassword('');
      setDisplayName('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No fue posible autenticar.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-press inline-flex items-center gap-1.5 rounded-full border border-ecora-border bg-ecora-white px-3 py-1 text-xs font-semibold text-ecora-forest hover:border-ecora-primary"
      >
        {user && !user.isGuest ? (
          <>
            <UserCheck className="h-3.5 w-3.5 text-ecora-primary" strokeWidth={2} />
            <span className="max-w-[120px] truncate">
              {user.displayName || user.email}
            </span>
          </>
        ) : (
          <>
            <User className="h-3.5 w-3.5 text-ecora-muted" strokeWidth={2} />
            <span>{t.nav.guestAccount}</span>
          </>
        )}
      </button>

      {open && (
        <div
          className="liquid-glass absolute right-0 top-full z-40 mt-2 w-80 origin-top-right rounded-2xl p-4"
          role="dialog"
          aria-label="Sesión de usuario"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold text-ecora-forest">
              {user && !user.isGuest ? 'Cuenta vinculada' : 'Sesión visitante'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-ecora-muted hover:bg-white/80 hover:text-ecora-forest"
              aria-label="Cerrar panel de cuenta"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {user && !user.isGuest ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-ecora-border bg-ecora-white p-3 text-xs">
                <p className="font-semibold text-ecora-forest">
                  {user.displayName || 'Usuario Ecora'}
                </p>
                <p className="text-ecora-muted">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await onLogout();
                  setOpen(false);
                }}
                className="btn-press flex w-full items-center justify-center gap-1.5 rounded-xl border border-ecora-border bg-ecora-white px-3 py-2 text-xs font-semibold text-ecora-forest hover:border-ecora-primary"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.nav.signOut}</span>
              </button>
            </div>
          ) : (
            <div>
              <p className="mb-3 text-xs text-ecora-muted">
                Opcional: vincula un correo para conservar tu historial entre dispositivos.
              </p>

              <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-ecora-canvas p-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setError(null);
                  }}
                  className={`rounded-lg py-1.5 font-semibold ${
                    tab === 'register'
                      ? 'bg-ecora-white text-ecora-forest shadow-sm'
                      : 'text-ecora-muted'
                  }`}
                >
                  Guardar cuenta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setError(null);
                  }}
                  className={`rounded-lg py-1.5 font-semibold ${
                    tab === 'login'
                      ? 'bg-ecora-white text-ecora-forest shadow-sm'
                      : 'text-ecora-muted'
                  }`}
                >
                  Iniciar sesión
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">
                {tab === 'register' && (
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Nombre (opcional)"
                    className="w-full rounded-xl border border-ecora-border bg-ecora-white px-3 py-2 text-xs text-ecora-ink placeholder:text-ecora-muted"
                  />
                )}

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="w-full rounded-xl border border-ecora-border bg-ecora-white px-3 py-2 text-xs text-ecora-ink placeholder:text-ecora-muted"
                />

                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña (mín. 8 caracteres)"
                  className="w-full rounded-xl border border-ecora-border bg-ecora-white px-3 py-2 text-xs text-ecora-ink placeholder:text-ecora-muted"
                />

                {error && (
                  <p className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#7F1D1D]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-press w-full rounded-xl bg-ecora-primary px-3 py-2 text-xs font-semibold text-white hover:bg-ecora-primaryHover disabled:opacity-60"
                >
                  {submitting
                    ? 'Procesando...'
                    : tab === 'register'
                      ? 'Vincular cuenta'
                      : 'Acceder'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
