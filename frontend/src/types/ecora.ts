export type Locale = 'es' | 'en';

export type WasteCategory =
  | 'organic'
  | 'paper_cardboard'
  | 'plastic'
  | 'glass'
  | 'metal'
  | 'electronic'
  | 'hazardous'
  | 'other'
  | 'unidentified';

export type AnalysisStatus =
  | 'completed'
  | 'low_confidence'
  | 'unidentified'
  | 'demo_mode';

export type CertaintyLevel = 'high' | 'medium' | 'low' | 'unidentified';

export type DemoScenarioId =
  | 'pet_bottle'
  | 'aluminum_can'
  | 'alkaline_battery'
  | 'greasy_cardboard'
  | 'blurry_uncertain';

export interface EngineStatus {
  mode: 'live' | 'demo';
  provider: string;
  model: string;
  supportsNumericConfidence: boolean;
  maxImageSizeBytes: number;
}

export interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  isGuest: boolean;
  preferredLocale: Locale;
  createdAt?: string;
}

export interface AuthSession {
  accessToken: string;
  user: UserProfile;
}

export interface ClassificationRecord {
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

export interface PaginatedHistoryResponse {
  items: ClassificationRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategoryStat {
  category: WasteCategory;
  count: number;
  percentage: number;
}

export interface MaterialStat {
  material: string;
  count: number;
}

export interface DashboardMetrics {
  totalAnalyzed: number;
  completedCount: number;
  lowConfidenceCount: number;
  demoExcludedCount: number;
  includesDemoData: boolean;
  recyclingParticipation: {
    recyclableCount: number;
    specialHandlingCount: number;
    nonRecyclableOrUncertainCount: number;
    recyclableSharePercent: number;
  };
  categoryDistribution: CategoryStat[];
  topMaterials: MaterialStat[];
  recentActivity: ClassificationRecord[];
}
