import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  ScanSearch,
  ShieldCheck,
  Database,
  CheckCircle2,
  ShieldAlert,
  Recycle,
  AlertTriangle,
  BarChart3,
} from 'lucide-react';
import type { DashboardMetrics, WasteCategory } from '../types/ecora';
import { dashboardService } from '../services/dashboardService';
import { CategoryBadge } from '../components/CategoryBadge';
import { useTranslation } from '../i18n/I18nContext';

interface IllustrativeSample {
  id: string;
  tabLabel: string;
  objectName: string;
  material: string;
  category: WasteCategory;
  statusLabel: string;
  isUncertain?: boolean;
  steps: string[];
  note: string;
}

const ILLUSTRATIVE_SAMPLES: IllustrativeSample[] = [
  {
    id: 'pet',
    tabLabel: 'Envase PET',
    objectName: 'Botella de agua mineral',
    material: 'Plástico PET (#1)',
    category: 'plastic',
    statusLabel: 'Identificación clara · Reciclable',
    steps: [
      'Vaciar por completo cualquier resto de líquido.',
      'Comprimir longitudinalmente para optimizar volumen.',
      'Depositar en el contenedor de envases plásticos.',
    ],
    note: 'Separar limpio evita que restos azucarados contaminen papel o cartón cercano.',
  },
  {
    id: 'battery',
    tabLabel: 'Pila usada',
    objectName: 'Pila alcalina AA agotada',
    material: 'Acero, zinc y dióxido de manganeso',
    category: 'hazardous',
    statusLabel: 'Tratamiento especial obligatorio',
    steps: [
      'No arrojar nunca a la basura doméstica ni a metales.',
      'Conservar en lugar seco y aislar polos si hay corrosión.',
      'Entregar en contenedor de pilas o punto limpio municipal.',
    ],
    note: 'Una sola pila mal desechada libera metales pesados y electrolitos corrosivos.',
  },
  {
    id: 'uncertain',
    tabLabel: 'Foto ambigua',
    objectName: 'Objeto desenfocado',
    material: 'Evidencia visual insuficiente',
    category: 'unidentified',
    statusLabel: 'Abstención responsable · Sin confirmar',
    isUncertain: true,
    steps: [
      'Tomar fotografía con luz directa y un único objeto en foco.',
      'Evitar depositar residuos dudosos en contenedores reciclables.',
    ],
    note: 'Ecora nunca presenta una clasificación dudosa como resultado confirmado.',
  },
];

export function LandingPage() {
  const { t } = useTranslation();
  const [sampleIndex, setSampleIndex] = useState(0);
  const [liveMetrics, setLiveMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    let mounted = true;
    dashboardService
      .getMetrics({ scope: 'global', includeDemo: false })
      .then((m) => {
        if (mounted) setLiveMetrics(m);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const sample = ILLUSTRATIVE_SAMPLES[sampleIndex];

  return (
    <div className="space-y-16 pb-8">
      {/* 1. HERO: Qué es Ecora + Acceso directo + Vista previa de diagnóstico */}
      <section className="bg-grid-pattern relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-18">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="liquid-glass-subtle inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-ecora-forest">
              <span className="h-2 w-2 rounded-full bg-ecora-accent shadow-[0_0_8px_#10B981]" />
              <span>ECORA · CLASIFICACIÓN INTELIGENTE</span>
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-[-0.03em] text-ecora-forest sm:text-5xl lg:leading-[1.08]">
              Clasifica tus residuos{' '}
              <span className="headline-accent">con inteligencia artificial.</span>
            </h1>

            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-ecora-muted">
              {t.landing.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/clasificar"
                className="btn-press inline-flex items-center gap-2 rounded-full bg-ecora-forest px-6 py-3 text-sm font-semibold text-ecora-canvas shadow-sm hover:opacity-90"
              >
                <span>{t.landing.primaryCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/guia"
                className="btn-press liquid-glass-subtle inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-ecora-forest hover:border-ecora-primary"
              >
                <BookOpen className="h-4 w-4 text-ecora-primary" />
                <span>{t.landing.secondaryCta}</span>
              </Link>
            </div>
          </div>

          {/* Interactive Diagnostic Preview in Liquid Glass */}
          <div className="lg:col-span-6">
            <div className="liquid-glass rounded-3xl p-4 sm:p-6">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ecora-muted">
                  Vista previa de diagnóstico
                </span>
                <div className="inline-flex rounded-full border border-ecora-border bg-ecora-white p-0.5 text-xs">
                  {ILLUSTRATIVE_SAMPLES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSampleIndex(idx)}
                      className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                        idx === sampleIndex
                          ? 'bg-ecora-forest text-ecora-canvas'
                          : 'text-ecora-muted hover:text-ecora-forest'
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-ecora-border bg-ecora-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-ecora-border pb-3.5">
                  <div>
                    <p className="text-base font-bold text-ecora-forest">
                      {sample.objectName}
                    </p>
                    <p className="mt-0.5 text-xs text-ecora-muted">
                      Material:{' '}
                      <span className="font-semibold text-ecora-ink">
                        {sample.material}
                      </span>
                    </p>
                  </div>
                  <CategoryBadge category={sample.category} size="sm" />
                </div>

                <div className="mt-3.5 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-ecora-forest">
                    {sample.isUncertain ? (
                      <ShieldAlert className="h-4 w-4 text-[#D97706]" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-ecora-primary" />
                    )}
                    <span>{sample.statusLabel}</span>
                  </div>

                  <ul className="space-y-2 text-xs text-ecora-ink">
                    {sample.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ecora-mint font-mono text-[10px] font-bold text-ecora-forest">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="border-t border-ecora-border pt-2.5 text-xs text-ecora-muted">
                    {sample.note}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CÓMO FUNCIONA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ecora-primary">
            Proceso
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ecora-forest sm:text-3xl">
            {t.landing.workflowTitle}
          </h2>
          <div className="section-hairline my-3" />
          <p className="text-sm text-ecora-muted">
            {t.landing.workflowSubtitle}
          </p>
        </div>

        <ol className="mt-7 grid gap-5 md:grid-cols-3">
          <li className="liquid-glass liquid-glass-interactive rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-ecora-border bg-ecora-white text-ecora-primary">
                <ScanSearch className="h-5 w-5" strokeWidth={1.9} />
              </div>
              <span className="font-mono text-xs font-bold text-ecora-primary">
                01
              </span>
            </div>
            <h3 className="mt-4 text-base font-bold text-ecora-forest">
              Sube la fotografía
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ecora-muted">
              Arrastra o toma una foto desde tu dispositivo. Validamos formato, tamaño y optimizamos la imagen automáticamente.
            </p>
          </li>

          <li className="liquid-glass liquid-glass-interactive rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-ecora-border bg-ecora-white text-ecora-primary">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.9} />
              </div>
              <span className="font-mono text-xs font-bold text-ecora-primary">
                02
              </span>
            </div>
            <h3 className="mt-4 text-base font-bold text-ecora-forest">
              Identificación y certeza
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ecora-muted">
              El modelo multimodal analiza el material visible y se abstiene si la foto es borrosa o ambigua.
            </p>
          </li>

          <li className="liquid-glass liquid-glass-interactive rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-ecora-border bg-ecora-white text-ecora-primary">
                <Database className="h-5 w-5" strokeWidth={1.9} />
              </div>
              <span className="font-mono text-xs font-bold text-ecora-primary">
                03
              </span>
            </div>
            <h3 className="mt-4 text-base font-bold text-ecora-forest">
              Instrucciones y registro
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ecora-muted">
              Recibe pasos claros de separación, ideas de reutilización o alertas de punto limpio, guardados en tu historial.
            </p>
          </li>
        </ol>
      </section>

      {/* 3. BENEFICIOS DE CLASIFICAR CORRECTAMENTE */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="liquid-glass rounded-3xl p-6 sm:p-8">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ecora-primary">
                Impacto práctico
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ecora-forest sm:text-3xl">
                {t.landing.benefitsTitle}
              </h2>
              <div className="section-hairline my-3" />
              <p className="text-sm leading-relaxed text-ecora-muted">
                Un solo residuo mal depositado puede inutilizar lotes enteros de papel o plástico recuperable.
              </p>
            </div>

            <div className="space-y-3.5 lg:col-span-7">
              <div className="flex items-start gap-3.5 rounded-2xl border border-ecora-border bg-ecora-white p-4">
                <Recycle className="mt-0.5 h-5 w-5 shrink-0 text-ecora-primary" />
                <div>
                  <h3 className="text-sm font-bold text-ecora-forest">
                    Menos contaminación cruzada
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ecora-muted">
                    Indica cuándo vaciar o comprimir envases y cuándo un cartón con grasa debe descartarse fuera del reciclaje limpio.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-ecora-border bg-ecora-white p-4">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div>
                  <h3 className="text-sm font-bold text-ecora-forest">
                    Manejo seguro de residuos críticos
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ecora-muted">
                    Pilas, medicamentos, aceites y electrónicos activan alertas obligatorias hacia puntos limpios autorizados.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-ecora-border bg-ecora-white p-4">
                <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-ecora-primary" />
                <div>
                  <h3 className="text-sm font-bold text-ecora-forest">
                    Métricas verificables sin cifras ficticias
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ecora-muted">
                    El panel muestra únicamente conteos y proporciones reales registradas en PostgreSQL.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ESTADÍSTICAS AMBIENTALES REALES */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="liquid-glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ecora-primary">
                Base de datos en vivo
              </p>
              <h2 className="mt-1 text-xl font-bold text-ecora-forest">
                {t.landing.liveStatsTitle}
              </h2>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-bold text-ecora-primary hover:text-ecora-forest"
            >
              <span>Abrir dashboard</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {liveMetrics && liveMetrics.totalAnalyzed > 0 ? (
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-ecora-border bg-ecora-white p-4">
                <dt className="text-xs text-ecora-muted">Residuos analizados</dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-ecora-forest">
                  {liveMetrics.totalAnalyzed}
                </dd>
              </div>
              <div className="rounded-2xl border border-ecora-border bg-ecora-white p-4">
                <dt className="text-xs text-ecora-muted">Potencial reciclable</dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-ecora-primary">
                  {liveMetrics.recyclingParticipation.recyclableSharePercent}%
                </dd>
              </div>
              <div className="rounded-2xl border border-ecora-border bg-ecora-white p-4">
                <dt className="text-xs text-ecora-muted">Material principal</dt>
                <dd className="mt-1 truncate text-base font-bold text-ecora-forest">
                  {liveMetrics.topMaterials[0]?.material ?? '—'}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ecora-border bg-ecora-white p-4">
              <p className="text-xs text-ecora-muted">
                {t.landing.liveStatsEmpty}
              </p>
              <Link
                to="/clasificar"
                className="btn-press rounded-full bg-ecora-forest px-4 py-2 text-xs font-semibold text-ecora-canvas hover:opacity-90"
              >
                Primer análisis
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
