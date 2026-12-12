import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Recycle,
  RefreshCcw,
  Leaf,
  FlaskConical,
  Clock,
  MapPin,
} from 'lucide-react';
import type { ClassificationRecord } from '../types/ecora';
import { CategoryBadge } from './CategoryBadge';
import { CATEGORY_META } from '../utils/categoryMeta';
import {
  formatConfidencePercent,
  formatDateTime,
} from '../utils/formatters';
import { useTranslation } from '../i18n/I18nContext';

interface ClassificationResultPanelProps {
  record: ClassificationRecord;
  showTimestamp?: boolean;
}

export function ClassificationResultPanel({
  record,
  showTimestamp = false,
}: ClassificationResultPanelProps) {
  const { t, locale } = useTranslation();
  const isUncertain =
    record.analysisStatus === 'low_confidence' ||
    record.analysisStatus === 'unidentified' ||
    record.category === 'unidentified';

  const confidenceLabel = formatConfidencePercent(record.confidence);
  const categoryMeta =
    CATEGORY_META[record.category] ?? CATEGORY_META.unidentified;

  return (
    <article className="liquid-glass overflow-hidden rounded-2xl">
      {/* Compact Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ecora-border bg-ecora-white/60 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {isUncertain ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FCD34D] bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
              <HelpCircle className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{t.status[record.analysisStatus]}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6EE7B7] bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B]">
              <CheckCircle2
                className="h-3.5 w-3.5 text-[#059669]"
                strokeWidth={2}
              />
              <span>{t.status[record.analysisStatus]}</span>
            </span>
          )}

          {record.isDemo && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FCD34D] bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
              <FlaskConical className="h-3 w-3" strokeWidth={2} />
              <span>Demo</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-ecora-muted">
          {confidenceLabel !== null ? (
            <span className="font-mono tabular-nums text-ecora-forest">
              Confianza: {confidenceLabel}
            </span>
          ) : (
            <span>{t.certainty[record.certaintyLevel]}</span>
          )}
          {record.latencyMs > 0 && (
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Clock className="h-3 w-3" />
              {(record.latencyMs / 1000).toFixed(1)}s
            </span>
          )}
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* Primary Identity */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ecora-forest">
              {record.identifiedObject}
            </h2>
            <p className="mt-1 text-sm text-ecora-muted">
              Material:{' '}
              <span className="font-semibold text-ecora-ink">
                {record.material}
              </span>
            </p>
            {showTimestamp && (
              <p className="mt-1 font-mono text-xs tabular-nums text-ecora-muted">
                {formatDateTime(record.createdAt, locale)}
              </p>
            )}
          </div>
          <CategoryBadge category={record.category} />
        </div>

        {/* Decision Grid: Recyclability + Destination */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-ecora-border bg-ecora-white p-3.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ecora-muted">
              <Recycle className="h-3.5 w-3.5 text-ecora-primary" />
              Reciclabilidad
            </span>
            <p className="mt-1.5 text-sm font-bold text-ecora-forest">
              {record.recyclable === null
                ? 'Por confirmar'
                : record.requiresSpecialHandling
                  ? 'Reciclaje especializado'
                  : record.recyclable
                    ? 'Sí, reciclable'
                    : 'No reciclable'}
            </p>
          </div>

          <div className="rounded-xl border border-ecora-border bg-ecora-white p-3.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ecora-muted">
              <MapPin className="h-3.5 w-3.5 text-ecora-primary" />
              Destino
            </span>
            <p className="mt-1.5 text-xs font-semibold leading-snug text-ecora-forest">
              {categoryMeta.containerTargetEs}
            </p>
          </div>
        </div>

        {/* Uncertainty or Special Handling Alert */}
        {isUncertain && (
          <div className="rounded-xl border border-[#FCD34D] bg-[#FEF3C7]/85 p-3.5 text-xs font-medium text-[#78350F]">
            Imagen insuficiente para confirmar el material. Toma otra foto con luz directa y un único objeto enfocado.
          </div>
        )}

        {(record.requiresSpecialHandling || record.warnings.length > 0) && (
          <div
            className={`rounded-xl border p-3.5 text-xs ${
              record.category === 'hazardous'
                ? 'border-[#FCA5A5] bg-[#FEE2E2]/85 text-[#7F1D1D]'
                : 'border-[#FCD34D] bg-[#FEF3C7]/85 text-[#78350F]'
            }`}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <div className="space-y-1">
                <p className="font-bold">
                  {record.requiresSpecialHandling
                    ? 'Tratamiento especial obligatorio'
                    : 'Advertencia'}
                </p>
                {record.warnings.length > 0 ? (
                  <ul className="list-disc space-y-0.5 pl-4">
                    {record.warnings.map((warn, idx) => (
                      <li key={idx}>{warn}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Entregar en punto limpio o gestor autorizado.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Disposal Steps */}
        {record.disposalInstructions.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-ecora-muted">
              Cómo desecharlo
            </h3>
            <ol className="mt-2.5 space-y-2">
              {record.disposalInstructions.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-ecora-border bg-ecora-white px-3.5 py-2.5 text-xs text-ecora-ink"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ecora-forest font-mono text-[11px] font-bold tabular-nums text-ecora-canvas">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Secondary Info Grid: Reuse & Environmental Impact */}
        {(record.reuseSuggestions.length > 0 || record.environmentalContext) && (
          <div className="grid gap-3 border-t border-ecora-border pt-4 sm:grid-cols-2">
            {record.reuseSuggestions.length > 0 && (
              <div className="rounded-xl border border-ecora-border bg-ecora-white p-3.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-ecora-forest">
                  <RefreshCcw className="h-3.5 w-3.5 text-ecora-primary" />
                  <span>Reutilización</span>
                </h3>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ecora-muted">
                  {record.reuseSuggestions.map((idea, idx) => (
                    <li key={idx}>• {idea}</li>
                  ))}
                </ul>
              </div>
            )}

            {record.environmentalContext && (
              <div className="rounded-xl border border-ecora-border bg-ecora-white p-3.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-ecora-forest">
                  <Leaf className="h-3.5 w-3.5 text-ecora-primary" />
                  <span>Impacto ambiental</span>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ecora-muted">
                  {record.environmentalContext}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
