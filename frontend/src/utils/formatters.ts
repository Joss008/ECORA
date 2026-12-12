import type { Locale } from '../types/ecora';

export function formatDateTime(iso: string, locale: Locale = 'es'): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}

export function formatConfidencePercent(confidence: number | null): string | null {
  if (confidence === null || confidence === undefined || Number.isNaN(confidence)) {
    return null;
  }
  const normalized = confidence <= 1 ? confidence * 100 : confidence;
  return `${Math.round(Math.min(100, Math.max(0, normalized)))}%`;
}
