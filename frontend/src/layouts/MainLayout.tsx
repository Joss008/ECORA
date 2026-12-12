import { useState, useEffect } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  Leaf,
  ScanLine,
  History,
  BarChart3,
  BookOpen,
  Menu,
  X,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-react';
import type { EngineStatus } from '../types/ecora';
import { classificationService } from '../services/classificationService';
import { useSession } from '../hooks/useSession';
import { useTranslation } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';
import { AccountPopover } from '../components/AccountPopover';

export function MainLayout() {
  const { t, locale, setLocale } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { user, register, login, logout } = useSession();
  const [engineStatus, setEngineStatus] = useState<EngineStatus | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    classificationService
      .getStatus()
      .then((s) => {
        if (active) setEngineStatus(s);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const navItems = [
    { to: '/', label: t.nav.home, icon: Leaf },
    { to: '/clasificar', label: t.nav.classifier, icon: ScanLine },
    { to: '/historial', label: t.nav.history, icon: History },
    { to: '/dashboard', label: t.nav.dashboard, icon: BarChart3 },
    { to: '/guia', label: t.nav.guide, icon: BookOpen },
  ];

  return (
    <div className="flex min-h-screen flex-col text-ecora-ink">
      {/* Floating Centered Pill Navbar (JAX reference + Light/Dark Theme Toggle) */}
      <div className="sticky top-3 z-30 px-4 sm:px-6">
        <header className="liquid-glass-pill mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full px-3 sm:h-16 sm:px-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 pl-1 text-ecora-forest"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ecora-primary text-white shadow-sm">
                <Leaf className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-bold tracking-tight sm:text-base">
                ECORA
              </span>
            </Link>

            {engineStatus && (
              <span
                title={`${engineStatus.provider} · ${engineStatus.model}`}
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold lg:inline-flex ${
                  engineStatus.mode === 'live'
                    ? 'border-ecora-mintBorder bg-ecora-mint text-ecora-forest'
                    : 'border-[#FCD34D] bg-[#FEF3C7] text-[#78350F]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    engineStatus.mode === 'live'
                      ? 'bg-ecora-accent'
                      : 'bg-[#D97706]'
                  }`}
                />
                <span>
                  {engineStatus.mode === 'live'
                    ? t.nav.engineLive
                    : t.nav.engineDemo}
                </span>
              </span>
            )}
          </div>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                    isActive
                      ? 'text-ecora-forest'
                      : 'text-ecora-muted hover:text-ecora-forest'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-ecora-primary" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Cambiar a tema oscuro'
                  : 'Cambiar a tema claro'
              }
              title={
                theme === 'light'
                  ? 'Cambiar a tema oscuro'
                  : 'Cambiar a tema claro'
              }
              className="btn-press inline-flex h-8 w-8 items-center justify-center rounded-full border border-ecora-border bg-ecora-white text-ecora-forest hover:border-ecora-primary"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Sun className="h-3.5 w-3.5" strokeWidth={2} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLocale(locale === 'es' ? 'en' : 'es')}
              className="btn-press hidden h-8 items-center rounded-full border border-ecora-border bg-ecora-white px-2.5 font-mono text-[11px] font-semibold uppercase text-ecora-forest hover:border-ecora-primary sm:inline-flex"
              title="Cambiar idioma / Switch language"
            >
              {locale}
            </button>

            <div className="hidden sm:block">
              <AccountPopover
                user={user}
                onRegister={register}
                onLogin={login}
                onLogout={logout}
              />
            </div>

            <Link
              to="/clasificar"
              className="btn-press hidden items-center gap-1 rounded-full bg-ecora-forest px-3.5 py-1.5 text-xs font-semibold text-ecora-canvas hover:opacity-90 lg:inline-flex"
            >
              <span>Clasificar</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ecora-border bg-ecora-white text-ecora-forest md:hidden"
              aria-label="Menú"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {mobileOpen && (
          <nav
            className="liquid-glass mx-auto mt-2 max-w-5xl rounded-2xl p-3 md:hidden"
            aria-label="Móvil"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                        isActive
                          ? 'bg-ecora-forest text-ecora-canvas'
                          : 'text-ecora-ink hover:bg-ecora-mint'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <div className="mt-2 flex items-center justify-between border-t border-ecora-border pt-2">
                <AccountPopover
                  user={user}
                  onRegister={register}
                  onLogin={login}
                  onLogout={logout}
                />
                <button
                  type="button"
                  onClick={() => setLocale(locale === 'es' ? 'en' : 'es')}
                  className="rounded-full border border-ecora-border bg-ecora-white px-3 py-1 font-mono text-xs font-semibold uppercase text-ecora-forest"
                >
                  {locale}
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Structured 3-Column Footer */}
      <footer className="mt-16 border-t border-ecora-border bg-ecora-white/60 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ecora-primary text-white">
                  <Leaf className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                <span className="text-sm font-bold tracking-tight text-ecora-forest">
                  ECORA
                </span>
              </div>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-ecora-muted">
                Turning waste into opportunity through artificial intelligence. Plataforma modular de clasificación y trazabilidad ambiental.
              </p>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ecora-muted">
                Plataforma
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-medium text-ecora-ink">
                <li>
                  <Link to="/clasificar" className="hover:text-ecora-primary">
                    Clasificador inteligente
                  </Link>
                </li>
                <li>
                  <Link to="/historial" className="hover:text-ecora-primary">
                    Historial de sesión
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-ecora-primary">
                    Dashboard de métricas reales
                  </Link>
                </li>
                <li>
                  <Link to="/guia" className="hover:text-ecora-primary">
                    Guía de separación
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ecora-muted">
                Hackathon
              </h3>
              <p className="mt-3 text-xs font-semibold text-ecora-forest">
                Arbiter Hacks V1
              </p>
              <p className="mt-1 text-xs text-ecora-muted">
                React · NestJS · PostgreSQL · Visión Multimodal
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ecora-border pt-6 text-xs text-ecora-muted">
            <span>© 2026 ECORA — AI Waste Classification Platform.</span>
            <div className="flex items-center gap-4">
              <Link to="/clasificar" className="hover:text-ecora-forest">
                {t.nav.classifier}
              </Link>
              <Link to="/historial" className="hover:text-ecora-forest">
                {t.nav.history}
              </Link>
              <Link to="/dashboard" className="hover:text-ecora-forest">
                {t.nav.dashboard}
              </Link>
              <Link to="/guia" className="hover:text-ecora-forest">
                {t.nav.guide}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
