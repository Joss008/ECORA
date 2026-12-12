import { useState, useEffect, useCallback } from 'react';
import type {
  ClassificationRecord,
  DemoScenarioId,
  EngineStatus,
  Locale,
} from '../types/ecora';
import { classificationService } from '../services/classificationService';
import {
  DEFAULT_MAX_IMAGE_BYTES,
  optimizeImageForUpload,
  validateImageFile,
} from '../utils/imageValidation';

export type AnalysisStage =
  | 'idle'
  | 'optimizing'
  | 'analyzing'
  | 'done'
  | 'error';

export function useClassifier(locale: Locale) {
  const [engineStatus, setEngineStatus] = useState<EngineStatus | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [demoScenario, setDemoScenario] =
    useState<DemoScenarioId>('pet_bottle');
  const [stage, setStage] = useState<AnalysisStage>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    classificationService
      .getStatus()
      .then((status) => {
        if (mounted) setEngineStatus(status);
      })
      .catch(() => {
        // Handled gracefully if backend hasn't started yet
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const selectFile = useCallback(
    (file: File | null) => {
      setErrorMessage(null);
      setResult(null);

      if (!file) {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setSelectedFile(null);
        setPreviewUrl(null);
        setStage('idle');
        return;
      }

      const maxBytes =
        engineStatus?.maxImageSizeBytes ?? DEFAULT_MAX_IMAGE_BYTES;
      const check = validateImageFile(file, maxBytes);

      if (!check.valid) {
        setErrorMessage(check.error ?? 'Archivo de imagen no válido.');
        setStage('error');
        return;
      }

      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setStage('idle');
    },
    [engineStatus?.maxImageSizeBytes, previewUrl],
  );

  const runClassification = useCallback(async () => {
    if (!selectedFile) {
      setErrorMessage('Selecciona primero una fotografía del residuo.');
      setStage('error');
      return;
    }

    try {
      setErrorMessage(null);
      setStage('optimizing');
      const optimized = await optimizeImageForUpload(selectedFile);

      setStage('analyzing');
      const record = await classificationService.classifyWaste({
        file: optimized,
        locale,
        demoScenario:
          engineStatus?.mode === 'demo' ? demoScenario : undefined,
      });

      setResult(record);
      setStage('done');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo completar el análisis del residuo.';
      setErrorMessage(msg);
      setStage('error');
    }
  }, [demoScenario, engineStatus?.mode, locale, selectedFile]);

  const reset = useCallback(() => {
    selectFile(null);
  }, [selectFile]);

  return {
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
    reset,
  };
}
