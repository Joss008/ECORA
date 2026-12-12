import { Link } from 'react-router-dom';
import { Plus, FlaskConical, ChevronLeft, ChevronRight } from 'lucide-react';
import type { WasteCategory } from '../types/ecora';
import { useHistory } from '../hooks/useHistory';
import { useTranslation } from '../i18n/I18nContext';
import { CategoryBadge } from '../components/CategoryBadge';
import { ClassificationResultPanel } from '../components/ClassificationResultPanel';
import { resolveImageUrl } from '../services/apiClient';
import { formatDateTime } from '../utils/formatters';

const FILTER_CATEGORIES: (WasteCategory | 'all')[] = [
  'all',
  'plastic',
  'paper_cardboard',
  'organic',
  'glass',
  'metal',
  'electronic',
  'hazardous',
  'other',
  'unidentified',
];

export function HistoryPage() {
  const { t, locale } = useTranslation();
  const {
    category,
    setCategory,
    page,
    setPage,
    data,
    selectedItem,
    setSelectedItem,
    loading,
    error,
  } = useHistory();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ecora-forest sm:text-3xl">
            {t.history.title}
          </h1>
          <p className="mt-1 text-sm text-ecora-muted">{t.history.subtitle}</p>
        </div>
        <Link
          to="/clasificar"
          className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-ecora-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-ecora-primaryHover"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>Nueva clasificación</span>
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Filtrar por categoría"
      >
        {FILTER_CATEGORIES.map((cat) => {
          const active = category === cat;
          const label =
            cat === 'all' ? t.history.allCategories : t.categories[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`btn-press rounded-full border px-3 py-1 text-xs font-semibold ${
                active
                  ? 'border-ecora-forest bg-ecora-forest text-ecora-canvas shadow-sm'
                  : 'border-ecora-border bg-ecora-white text-ecora-muted hover:text-ecora-forest'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-[#FCA5A5] bg-[#FEE2E2]/90 p-4 text-xs font-medium text-[#7F1D1D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="liquid-glass h-20 animate-pulse rounded-2xl"
              />
            ))}
          </div>
          <div className="liquid-glass h-96 animate-pulse rounded-2xl lg:col-span-7" />
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="liquid-glass mt-8 rounded-2xl p-10 text-center">
          <p className="text-sm font-bold text-ecora-forest">
            {t.history.emptyTitle}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-ecora-muted">
            {t.history.emptyBody}
          </p>
          <Link
            to="/clasificar"
            className="btn-press mt-5 inline-flex items-center gap-1.5 rounded-xl bg-ecora-primary px-4 py-2 text-xs font-semibold text-white hover:bg-ecora-primaryHover"
          >
            <span>Ir al clasificador</span>
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* Left Ledger List */}
          <div className="space-y-3 lg:col-span-5">
            <div className="liquid-glass divide-y divide-ecora-border/70 overflow-hidden rounded-2xl">
              {data.items.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className={`flex w-full items-center gap-3.5 p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-ecora-mint/75'
                        : 'hover:bg-white/65'
                    }`}
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ecora-border bg-white">
                      {item.imageUrl ? (
                        <img
                          src={resolveImageUrl(item.imageUrl)}
                          alt={item.identifiedObject}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-ecora-forest">
                          {item.identifiedObject}
                        </p>
                        {item.isDemo && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FCD34D] bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-semibold text-[#78350F]">
                            <FlaskConical className="h-2.5 w-2.5" />
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-ecora-muted">
                        {item.material}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <CategoryBadge category={item.category} size="sm" />
                        <span className="font-mono text-[11px] tabular-nums text-ecora-muted">
                          {formatDateTime(item.createdAt, locale)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {data.totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-ecora-muted">
                <span className="font-mono tabular-nums">
                  {data.page} / {data.totalPages} ({data.total})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-xl border border-ecora-border bg-white/80 p-1.5 text-ecora-forest disabled:opacity-40"
                    aria-label="Página anterior"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-ecora-border bg-white/80 p-1.5 text-ecora-forest disabled:opacity-40"
                    aria-label="Página siguiente"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Inspection Panel */}
          <div className="space-y-4 lg:col-span-7">
            {selectedItem && (
              <>
                {selectedItem.imageUrl && (
                  <div className="liquid-glass overflow-hidden rounded-2xl p-3">
                    <img
                      src={resolveImageUrl(selectedItem.imageUrl)}
                      alt={selectedItem.identifiedObject}
                      className="max-h-60 w-full rounded-xl bg-white/70 object-contain"
                    />
                  </div>
                )}
                <ClassificationResultPanel
                  record={selectedItem}
                  showTimestamp
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
