import { Link } from 'react-router-dom';
import { Camera, Sun, Maximize2, History } from 'lucide-react';
import { useClassifier } from '../hooks/useClassifier';
import { useTranslation } from '../i18n/I18nContext';
import { UploadDropzone } from '../components/UploadDropzone';
import { ClassificationResultPanel } from '../components/ClassificationResultPanel';

export function ClassifierPage() {
  const { t, locale } = useTranslation();
  const {
    engineStatus,
    selectedFile,
    previewUrl,
    demoScenario,
    setDemoScenario,
    stage,
    errorMessage,
    result,
    selectFile,
    runClassification,
  } = useClassifier(locale);

  const isBusy = stage === 'optimizing' || stage === 'analyzing';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ecora-forest sm:text-3xl">
            {t.classifier.title}
          </h1>
          <p className="mt-1 text-sm text-ecora-muted">
            {t.classifier.subtitle}
          </p>
        </div>
        <Link
          to="/historial"
          className="liquid-glass-subtle inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-ecora-forest hover:bg-white/85"
        >
          <History className="h-3.5 w-3.5 text-ecora-primary" strokeWidth={2} />
          <span>Ver historial</span>
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Upload & Compact Tips */}
        <div className="space-y-4 lg:col-span-5">
          <UploadDropzone
            engineStatus={engineStatus}
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            demoScenario={demoScenario}
            onChangeDemoScenario={setDemoScenario}
            stage={stage}
            errorMessage={errorMessage}
            onSelectFile={selectFile}
            onAnalyze={runClassification}
          />

          <div className="liquid-glass-subtle flex flex-wrap gap-3 rounded-2xl p-3.5 text-xs text-ecora-muted">
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-ecora-primary" />
              Un objeto por foto
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sun className="h-3.5 w-3.5 text-ecora-primary" />
              Buena luz
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Camera className="h-3.5 w-3.5 text-ecora-primary" />
              Sin desenfoque
            </span>
          </div>
        </div>

        {/* Right Column: Result Sheet */}
        <div className="lg:col-span-7">
          {isBusy ? (
            <div className="liquid-glass rounded-2xl p-7">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-ecora-primary" />
                <p className="text-sm font-bold text-ecora-forest">
                  {stage === 'optimizing'
                    ? 'Optimizando imagen...'
                    : 'Analizando material con IA...'}
                </p>
              </div>
              <div className="mt-5 space-y-3">
                <div className="h-5 w-1/3 animate-pulse rounded-lg bg-ecora-white/70" />
                <div className="h-20 w-full animate-pulse rounded-xl bg-ecora-white/70" />
                <div className="h-24 w-full animate-pulse rounded-xl bg-ecora-white/70" />
              </div>
            </div>
          ) : result ? (
            <ClassificationResultPanel record={result} />
          ) : (
            <div className="liquid-glass-subtle flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-dashed p-8 text-center">
              <p className="text-sm font-bold text-ecora-forest">
                Esperando fotografía
              </p>
              <p className="mt-1 max-w-xs text-xs text-ecora-muted">
                Aquí aparecerá el material detectado, su contenedor y los pasos para desecharlo correctamente.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
