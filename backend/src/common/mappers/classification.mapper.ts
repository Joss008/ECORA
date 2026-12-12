import type {
  AnalysisStatus,
  CertaintyLevel,
  Classification,
  WasteCategory,
} from '@prisma/client';

export interface ClassificationResponseDto {
  id: string;
  imageUrl: string;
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
  isDemo: boolean;
  providerName: string;
  modelName: string;
  latencyMs: number;
  createdAt: string;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

export function mapClassificationToDto(
  row: Classification,
): ClassificationResponseDto {
  return {
    id: row.id,
    imageUrl: row.imageUrl,
    identifiedObject: row.identifiedObject,
    material: row.material,
    category: row.category,
    certaintyLevel: row.certaintyLevel,
    confidence: row.confidence,
    recyclable: row.recyclable,
    requiresSpecialHandling: row.requiresSpecialHandling,
    disposalInstructions: toStringArray(row.disposalInstructions),
    reuseSuggestions: toStringArray(row.reuseSuggestions),
    environmentalContext: row.environmentalContext,
    warnings: toStringArray(row.warnings),
    analysisStatus: row.analysisStatus,
    isDemo: row.isDemo,
    providerName: row.providerName,
    modelName: row.modelName,
    latencyMs: row.latencyMs,
    createdAt: row.createdAt.toISOString(),
  };
}
