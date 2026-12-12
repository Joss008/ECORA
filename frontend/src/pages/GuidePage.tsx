import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { WasteCategory } from '../types/ecora';
import { CATEGORY_META } from '../utils/categoryMeta';
import { useTranslation } from '../i18n/I18nContext';

const GUIDE_CATEGORIES: WasteCategory[] = [
  'plastic',
  'paper_cardboard',
  'organic',
  'glass',
  'metal',
  'electronic',
  'hazardous',
  'other',
];

export function GuidePage() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<WasteCategory>('plastic');
  const meta = CATEGORY_META[selected];
  const Icon = meta.icon;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ecora-forest sm:text-3xl">
            {t.guide.title}
          </h1>
          <p className="mt-1 text-sm text-ecora-muted">{t.guide.subtitle}</p>
        </div>
        <Link
          to="/clasificar"
          className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-ecora-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-ecora-primaryHover"
        >
          <span>Clasificar foto</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <nav
          className="flex flex-row gap-1.5 overflow-x-auto lg:col-span-4 lg:flex-col"
          aria-label="Categorías"
        >
          {GUIDE_CATEGORIES.map((cat) => {
            const itemMeta = CATEGORY_META[cat];
            const ItemIcon = itemMeta.icon;
            const active = selected === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelected(cat)}
                className={`btn-press flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-xs font-semibold ${
                  active
                    ? 'border-ecora-forest bg-ecora-forest text-ecora-canvas shadow-sm'
                    : 'border-ecora-border bg-ecora-white text-ecora-forest hover:border-ecora-primary'
                }`}
              >
                <ItemIcon className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{t.categories[cat]}</span>
              </button>
            );
          })}
        </nav>

        <article className="liquid-glass rounded-2xl p-6 lg:col-span-8">
          <div className="flex items-center gap-3 border-b border-ecora-border/70 pb-4">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ecora-forest">
                {t.categories[selected]}
              </h2>
              <p className="text-xs font-medium text-ecora-muted">
                {meta.containerTargetEs}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-ecora-muted">
                Ejemplos frecuentes
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-ecora-ink">
                {meta.examplesEs.map((ex, i) => (
                  <li key={i}>• {ex}</li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7]/70 p-4 dark:border-[#255C3D] dark:bg-[#143322]/70">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#14532D] dark:text-[#86EFAC]">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>Cómo prepararlo</span>
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#14532D] dark:text-[#BBF7D0]">
                  {meta.preparationRulesEs.map((rule, i) => (
                    <li key={i}>• {rule}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/70 p-4 dark:border-[#7A2A2A] dark:bg-[#3E1616]/70">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#7F1D1D] dark:text-[#FCA5A5]">
                  <XCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                  <span>Errores a evitar</span>
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#7F1D1D] dark:text-[#FECACA]">
                  {meta.commonMistakesEs.map((err, i) => (
                    <li key={i}>• {err}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
