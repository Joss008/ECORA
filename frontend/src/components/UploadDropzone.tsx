import React, { useRef, useState } from 'react';
import {
  Upload,
  Camera,
  RefreshCw,
  ScanLine,
  Info,
  AlertCircle,
} from 'lucide-react';
import type { DemoScenarioId, EngineStatus } from '../types/ecora';
import type { AnalysisStage } from '../hooks/useClassifier';
import { formatBytes } from '../utils/imageValidation';
import { useTranslation } from '../i18n/I18nContext';

interface UploadDropzoneProps {
  engineStatus: EngineStatus | null;
  selectedFile: File | null;
  previewUrl: string | null;
  demoScenario: DemoScenarioId;
  onChangeDemoScenario: (scenario: DemoScenarioId) => void;
  stage: AnalysisStage;
  errorMessage: string | null;
  onSelectFile: (file: File | null) => void;
  onAnalyze: () => void;
}

const DEMO_SCENARIOS: { id: DemoScenarioId; label: string }[] = [
  { id: 'pet_bottle', label: 'Botella plástica PET' },
  { id: 'aluminum_can', label: 'Lata de aluminio' },
  { id: 'alkaline_battery', label: 'Pila alcalina (peligroso)' },
  { id: 'greasy_cardboard', label: 'Cartón con grasa' },
  { id: 'blurry_uncertain', label: 'Foto ambigua (baja certeza)' },
];

export function UploadDropzone({
  engineStatus,
  selectedFile,
  previewUrl,
  demoScenario,
  onChangeDemoScenario,
  stage,
  errorMessage,
  onSelectFile,
  onAnalyze,
}: UploadDropzoneProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isBusy = stage === 'optimizing' || stage === 'analyzing';

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      onSelectFile(dropped);
    }
  };

  return (
    <div className="space-y-3.5">
      {engineStatus?.mode === 'demo' && (
        <div className="rounded-2xl border border-[#FCD34D] bg-[#FEF3C7]/90 p-3.5 text-xs text-[#78350F] backdrop-blur-md">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
            <div className="w-full space-y-2">
              <p className="font-bold">{t.classifier.demoNoticeTitle}</p>
              <p>{t.classifier.demoNoticeBody}</p>
              <select
                id="demo-scenario-select"
                value={demoScenario}
                onChange={(e) =>
                  onChangeDemoScenario(e.target.value as DemoScenarioId)
                }
                disabled={isBusy}
                className="w-full rounded-xl border border-[#F59E0B]/50 bg-white px-3 py-1.5 text-xs font-medium text-ecora-ink"
              >
                {DEMO_SCENARIOS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`liquid-glass rounded-2xl p-5 transition-all duration-150 ${
          isDragging ? 'ring-2 ring-ecora-primary bg-ecora-mint/60' : ''
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            if (file) onSelectFile(file);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            if (file) onSelectFile(file);
            e.target.value = '';
          }}
        />

        {!previewUrl ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-ecora-mintBorder bg-ecora-mint text-ecora-forest shadow-sm">
              <Upload className="h-5 w-5" strokeWidth={2} />
            </div>
            <p className="text-sm font-bold text-ecora-forest">
              {t.classifier.dropTitle}
            </p>
            <p className="mt-1 text-xs text-ecora-muted">
              {t.classifier.dropHint}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-press inline-flex items-center gap-2 rounded-xl bg-ecora-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-ecora-primaryHover"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t.classifier.selectButton}</span>
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="btn-press inline-flex items-center gap-2 rounded-xl border border-ecora-border bg-ecora-white px-4 py-2.5 text-xs font-semibold text-ecora-forest hover:border-ecora-primary"
              >
                <Camera className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t.classifier.cameraButton}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-ecora-border bg-ecora-white">
              <img
                src={previewUrl}
                alt="Vista previa del residuo"
                className="max-h-72 w-full object-contain"
              />
            </div>

            {selectedFile && (
              <div className="flex items-center justify-between gap-2 text-xs text-ecora-muted">
                <span className="truncate font-semibold text-ecora-forest">
                  {selectedFile.name}
                </span>
                <span className="shrink-0 font-mono tabular-nums">
                  {formatBytes(selectedFile.size)}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isBusy}
                onClick={onAnalyze}
                className="btn-press inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ecora-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-ecora-primaryHover disabled:opacity-60"
              >
                <ScanLine
                  className={`h-4 w-4 ${isBusy ? 'animate-pulse' : ''}`}
                  strokeWidth={2}
                />
                <span>
                  {stage === 'optimizing'
                    ? 'Preparando...'
                    : stage === 'analyzing'
                      ? t.classifier.analyzingButton
                      : t.classifier.analyzeButton}
                </span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-ecora-border bg-ecora-white px-3.5 py-2.5 text-xs font-semibold text-ecora-forest hover:border-ecora-primary disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t.classifier.changeImage}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#FCA5A5] bg-[#FEE2E2]/90 p-3.5 text-xs text-[#7F1D1D] backdrop-blur-md"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
          <div>
            <p className="font-bold">No pudimos analizar esta imagen</p>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
