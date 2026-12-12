import { z } from 'zod';
import type {
  AnalysisStatus,
  CertaintyLevel,
  WasteCategory,
} from '@prisma/client';
import type { SupportedLocale } from '../ports/vision-classifier.port';

const CATEGORY_VALUES = [
  'organic',
  'paper_cardboard',
  'plastic',
  'glass',
  'metal',
  'electronic',
  'hazardous',
  'other',
  'unidentified',
] as const;

const CERTAINTY_VALUES = ['high', 'medium', 'low', 'unidentified'] as const;

const rawAiPayloadSchema = z.object({
  identifiedObject: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.slice(0, 180)),
  material: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.slice(0, 180)),
  category: z.enum(CATEGORY_VALUES).catch('unidentified'),
  certaintyLevel: z.enum(CERTAINTY_VALUES).catch('low'),
  confidence: z.number().min(0).max(1).nullable().optional(),
  recyclable: z
    .union([
      z.boolean(),
      z.enum(['true', 'false']).transform((v) => v === 'true'),
    ])
    .nullable()
    .optional()
    .catch(null)
    .default(null),
  requiresSpecialHandling: z.boolean().optional().catch(false).default(false),
  disposalInstructions: z
    .array(
      z
        .string()
        .trim()
        .transform((s) => s.slice(0, 400)),
    )
    .optional()
    .default([])
    .transform((arr) => arr.filter((s) => s.length > 0).slice(0, 6)),
  reuseSuggestions: z
    .array(
      z
        .string()
        .trim()
        .transform((s) => s.slice(0, 400)),
    )
    .optional()
    .default([])
    .transform((arr) => arr.filter((s) => s.length > 0).slice(0, 4)),
  environmentalContext: z
    .string()
    .trim()
    .transform((s) => s.slice(0, 800))
    .nullable()
    .optional()
    .default(null),
  warnings: z
    .array(
      z
        .string()
        .trim()
        .transform((s) => s.slice(0, 400)),
    )
    .optional()
    .default([])
    .transform((arr) => arr.filter((s) => s.length > 0).slice(0, 5)),
});

export interface NormalizedClassification {
  identifiedObject: string;
  material: string;
  category: WasteCategory;
  certaintyLevel: CertaintyLevel;
  confidence: number | null;
  recyclable: boolean | null;
  requiresSpecialHandling: boolean;
  disposalInstructions: string[];
  reuseSuggestions: string[];
  environmentalContext: string | null;
  warnings: string[];
  analysisStatus: AnalysisStatus;
}

const HAZARDOUS_KEYWORDS = [
  'pila',
  'batería',
  'bateria',
  'litio',
  'lithium',
  'battery',
  'medicamento',
  'jeringa',
  'disolvente',
  'solvent',
  'pesticida',
  'aceite de motor',
  'fluorescente',
  'mercurio',
];

export function extractJsonObject(raw: unknown): unknown {
  if (typeof raw === 'object' && raw !== null) {
    return raw;
  }
  if (typeof raw !== 'string') {
    throw new Error('La respuesta del proveedor de IA no contiene texto JSON.');
  }

  // Strip optional <think>...</think> reasoning blocks emitted by reasoning VL models
  const withoutThinking = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();
  const fenceMatch = withoutThinking.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : withoutThinking;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error(
      'No se encontró un objeto JSON válido en la respuesta del proveedor de IA.',
    );
  }

  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

export function normalizeVisionClassification(params: {
  rawOutput: unknown;
  isDemo: boolean;
  supportsNumericConfidence: boolean;
  locale: SupportedLocale;
}): NormalizedClassification {
  const jsonCandidate = extractJsonObject(params.rawOutput);
  const parsed = rawAiPayloadSchema.parse(jsonCandidate);

  // 1. Numeric confidence is strictly preserved ONLY when the provider natively emits calibrated scores
  const confidence =
    params.supportsNumericConfidence &&
    typeof parsed.confidence === 'number' &&
    !Number.isNaN(parsed.confidence)
      ? Number(parsed.confidence.toFixed(4))
      : null;

  const lowNumericConfidence = confidence !== null && confidence < 0.65;
  const isUncertain =
    parsed.category === 'unidentified' ||
    parsed.certaintyLevel === 'low' ||
    parsed.certaintyLevel === 'unidentified' ||
    lowNumericConfidence;

  let category: WasteCategory = parsed.category;
  let certaintyLevel: CertaintyLevel = parsed.certaintyLevel;
  let recyclable: boolean | null = parsed.recyclable ?? null;
  let requiresSpecialHandling = parsed.requiresSpecialHandling;
  const warnings = [...parsed.warnings];
  let reuseSuggestions = [...parsed.reuseSuggestions];
  const disposalInstructions = [...parsed.disposalInstructions];

  // 2. Enforce honest abstention when certainty is low or unidentified
  if (isUncertain) {
    recyclable = null;
    if (lowNumericConfidence && certaintyLevel === 'high') {
      certaintyLevel = 'low';
    }
    if (warnings.length === 0) {
      warnings.push(
        params.locale === 'en'
          ? 'Visual certainty is insufficient to confirm this classification. Please retake the photo with good lighting and a single object in focus.'
          : 'La certeza visual no es suficiente para confirmar esta clasificación. Toma una nueva fotografía con buena luz enfocando un único residuo.',
      );
    }
  }

  // 3. Deterministic safety overrides for hazardous & electronic waste
  const combinedText =
    `${parsed.identifiedObject} ${parsed.material}`.toLowerCase();
  const matchesHazardousKeyword = HAZARDOUS_KEYWORDS.some((kw) =>
    combinedText.includes(kw),
  );

  if (
    category === 'hazardous' ||
    category === 'electronic' ||
    matchesHazardousKeyword
  ) {
    requiresSpecialHandling = true;
    if (category === 'hazardous') {
      // Never encourage domestic reuse of hazardous waste containers/batteries
      reuseSuggestions = [];
    }
    if (warnings.length === 0) {
      warnings.push(
        params.locale === 'en'
          ? 'Do not dispose of this item in household bins. Deliver it to an authorized hazardous/e-waste collection point.'
          : 'No deseches este residuo en contenedores domésticos convencionales. Entrégalo en un punto limpio o centro de recolección autorizado.',
      );
    }
  }

  if (disposalInstructions.length === 0) {
    disposalInstructions.push(
      params.locale === 'en'
        ? 'Verify local municipal sorting guidelines before discarding this item.'
        : 'Verifica las normas de separación de tu municipio antes de depositar este objeto.',
    );
  }

  // 4. Determine canonical analysisStatus
  let analysisStatus: AnalysisStatus = 'completed';
  if (category === 'unidentified' || certaintyLevel === 'unidentified') {
    analysisStatus = 'unidentified';
    category = 'unidentified';
  } else if (isUncertain) {
    analysisStatus = 'low_confidence';
  } else if (params.isDemo) {
    analysisStatus = 'demo_mode';
  }

  return {
    identifiedObject: parsed.identifiedObject,
    material: parsed.material,
    category,
    certaintyLevel,
    confidence,
    recyclable,
    requiresSpecialHandling,
    disposalInstructions,
    reuseSuggestions,
    environmentalContext: parsed.environmentalContext,
    warnings,
    analysisStatus,
  };
}
