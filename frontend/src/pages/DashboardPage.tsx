import { Link } from 'react-router-dom';
import { RefreshCw, FlaskConical, ArrowUpRight } from 'lucide-react';
import { useDashboard } from '../hooks/useDashboard';
import { useTranslation } from '../i18n/I18nContext';
import { CATEGORY_META } from '../utils/categoryMeta';
import { CategoryBadge } from '../components/CategoryBadge';
import { formatDateTime } from '../utils/formatters';

export function DashboardPage() {
  const { t, locale } = useTranslation();
  const {
    scope,
    setScope,
    includeDemo,
    setIncludeDemo,
    metrics,
    loading,
    error,
    refresh,
  } = useDashboard('global', false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ecora-forest sm:text-3xl">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-ecora-muted">
            {t.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-ecora-border bg-ecora-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScope('global')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                scope === 'global'
                  ? 'bg-ecora-forest text-ecora-canvas'
                  : 'text-ecora-muted hover:text-ecora-forest'
              }`}
            >
              {t.dashboard.scopeGlobal}
            </button>
            <button
              type="button"
              onClick={() => setScope('personal')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                scope === 'personal'
                  ? 'bg-ecora-forest text-ecora-canvas'
                  : 'text-ecora-muted hover:text-ecora-forest'
              }`}
            >
              {t.dashboard.scopePersonal}
            </button>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ecora-border bg-ecora-white px-3 py-1.5 text-xs font-medium text-ecora-forest">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="h-3.5 w-3.5 accent-ecora-primary"
            />
            <span>{t.dashboard.includeDemoLabel}</span>
          </label>

          <button
            type="button"
            onClick={refresh}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-ecora-border bg-ecora-white px-3 py-1.5 text-xs font-semibold text-ecora-forest hover:border-ecora-primary"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {metrics?.includesDemoData && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl border border-[#FCD34D] bg-[#FEF3C7]/90 px-4 py-2.5 text-xs font-medium text-[#78350F]">
          <FlaskConical className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>Mostrando registros de demostración junto con datos reales.</span>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl border border-[#FCA5A5] bg-[#FEE2E2]/90 p-4 text-xs font-medium text-[#7F1D1D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-5">
          <div className="liquid-glass h-24 animate-pulse rounded-2xl" />
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="liquid-glass h-64 animate-pulse rounded-2xl" />
            <div className="liquid-glass h-64 animate-pulse rounded-2xl" />
          </div>
        </div>
      ) : !metrics || metrics.totalAnalyzed === 0 ? (
        <div className="liquid-glass rounded-2xl p-10 text-center">
          <p className="text-sm font-bold text-ecora-forest">
            Sin registros reales aún
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-ecora-muted">
            Analiza tu primera fotografía para generar métricas reales en el panel.
          </p>
          <Link
            to="/clasificar"
            className="btn-press mt-5 inline-flex items-center gap-1.5 rounded-xl bg-ecora-primary px-4 py-2 text-xs font-semibold text-white hover:bg-ecora-primaryHover"
          >
            <span>Clasificar residuo</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Primary Metric Cards */}
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="liquid-glass rounded-2xl p-5">
              <dt className="text-xs font-medium text-ecora-muted">
                Total analizados
              </dt>
              <dd className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-ecora-forest">
                {metrics.totalAnalyzed}
              </dd>
            </div>

            <div className="liquid-glass rounded-2xl p-5">
              <dt className="text-xs font-medium text-ecora-muted">
                Confirmados
              </dt>
              <dd className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-ecora-forest">
                {metrics.completedCount}
                <span className="ml-2 text-xs font-normal text-ecora-muted">
                  ({metrics.lowConfidenceCount} dudosos)
                </span>
              </dd>
            </div>

            <div className="liquid-glass rounded-2xl p-5">
              <dt className="text-xs font-medium text-ecora-muted">
                Reciclables
              </dt>
              <dd className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-ecora-primary">
                {metrics.recyclingParticipation.recyclableCount}
                <span className="ml-2 text-xs font-normal text-ecora-muted">
                  ({metrics.recyclingParticipation.recyclableSharePercent}%)
                </span>
              </dd>
            </div>

            <div className="liquid-glass rounded-2xl p-5">
              <dt className="text-xs font-medium text-ecora-muted">
                Punto limpio / especial
              </dt>
              <dd className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[#B45309]">
                {metrics.recyclingParticipation.specialHandlingCount}
              </dd>
            </div>
          </dl>

          {/* Participation Bar */}
          <section className="liquid-glass rounded-2xl p-5">
            <h2 className="text-sm font-bold text-ecora-forest">
              Participación por destino
            </h2>
            {(() => {
              const total = Math.max(1, metrics.totalAnalyzed);
              const recPct =
                (metrics.recyclingParticipation.recyclableCount / total) * 100;
              const specPct =
                (metrics.recyclingParticipation.specialHandlingCount / total) *
                100;
              const otherPct = Math.max(0, 100 - recPct - specPct);

              return (
                <div className="mt-3.5 space-y-3">
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-ecora-white/80">
                    {recPct > 0 && (
                      <div
                        style={{ width: `${recPct}%` }}
                        className="bg-[#059669]"
                      />
                    )}
                    {specPct > 0 && (
                      <div
                        style={{ width: `${specPct}%` }}
                        className="bg-[#D97706]"
                      />
                    )}
                    {otherPct > 0 && (
                      <div
                        style={{ width: `${otherPct}%` }}
                        className="bg-[#94A3B8]"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-5 text-xs font-medium">
                    <span className="flex items-center gap-2 text-ecora-forest">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                      Reciclable: {metrics.recyclingParticipation.recyclableCount}
                    </span>
                    <span className="flex items-center gap-2 text-ecora-forest">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
                      Especial: {metrics.recyclingParticipation.specialHandlingCount}
                    </span>
                    <span className="flex items-center gap-2 text-ecora-forest">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#94A3B8]" />
                      Resto / sin confirmar:{' '}
                      {
                        metrics.recyclingParticipation
                          .nonRecyclableOrUncertainCount
                      }
                    </span>
                  </div>
                </div>
              );
            })()}
          </section>

          {/* Category Distribution & Top Materials */}
          <div className="grid gap-5 lg:grid-cols-12">
            <section className="liquid-glass rounded-2xl p-5 lg:col-span-7">
              <h2 className="text-sm font-bold text-ecora-forest">
                Distribución por categorías
              </h2>
              <div className="mt-4 space-y-3">
                {metrics.categoryDistribution.map((row) => {
                  const meta =
                    CATEGORY_META[row.category] ?? CATEGORY_META.other;
                  return (
                    <div key={row.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ecora-forest">
                          {t.categories[row.category]}
                        </span>
                        <span className="font-mono tabular-nums text-ecora-muted">
                          {row.count} ({row.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-ecora-white/80">
                        <div
                          className={`h-full rounded-full ${meta.barColor}`}
                          style={{ width: `${Math.max(4, row.percentage)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="liquid-glass rounded-2xl p-5 lg:col-span-5">
              <h2 className="text-sm font-bold text-ecora-forest">
                Materiales frecuentes
              </h2>
              <ul className="mt-4 divide-y divide-ecora-border/70">
                {metrics.topMaterials.map((mat, index) => (
                  <li
                    key={mat.material}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="font-mono font-semibold text-ecora-muted tabular-nums">
                        {index + 1}.
                      </span>
                      <span className="truncate font-semibold text-ecora-forest">
                        {mat.material}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full border border-ecora-border bg-ecora-white px-2.5 py-0.5 font-mono font-semibold tabular-nums text-ecora-forest">
                      {mat.count}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Recent Activity Table */}
          <section className="liquid-glass overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-ecora-border bg-ecora-white/45 px-5 py-3.5">
              <h2 className="text-sm font-bold text-ecora-forest">
                Actividad reciente
              </h2>
              <Link
                to="/historial"
                className="text-xs font-semibold text-ecora-primary hover:text-ecora-forest"
              >
                Ver historial →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-ecora-border bg-ecora-white/35 text-ecora-muted">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Objeto</th>
                    <th className="px-5 py-2.5 font-semibold">Material</th>
                    <th className="px-5 py-2.5 font-semibold">Categoría</th>
                    <th className="px-5 py-2.5 font-semibold">Estado</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ecora-border/60">
                  {metrics.recentActivity.map((item) => (
                    <tr key={item.id} className="hover:bg-white/50">
                      <td className="px-5 py-3 font-semibold text-ecora-forest">
                        {item.identifiedObject}
                      </td>
                      <td className="px-5 py-3 text-ecora-ink">
                        {item.material}
                      </td>
                      <td className="px-5 py-3">
                        <CategoryBadge category={item.category} size="sm" />
                      </td>
                      <td className="px-5 py-3 text-ecora-muted">
                        {t.status[item.analysisStatus]}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-ecora-muted">
                        {formatDateTime(item.createdAt, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
