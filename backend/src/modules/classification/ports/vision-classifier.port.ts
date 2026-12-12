export const VISION_CLASSIFIER_PORT = Symbol('VISION_CLASSIFIER_PORT');

export type SupportedLocale = 'es' | 'en';

export type DemoScenario =
  | 'pet_bottle'
  | 'aluminum_can'
  | 'alkaline_battery'
  | 'greasy_cardboard'
  | 'blurry_uncertain';

export interface VisionClassificationInput {
  imageBuffer: Buffer;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  locale: SupportedLocale;
  demoScenario?: DemoScenario;
}

export interface VisionProviderMetadata {
  mode: 'live' | 'demo';
  providerName: string;
  modelName: string;
  supportsNumericConfidence: boolean;
}

export interface VisionProviderRawResult {
  rawOutput: unknown;
  isDemo: boolean;
  providerName: string;
  modelName: string;
  latencyMs: number;
  meta?: Record<string, unknown>;
}

export interface VisionClassifierPort {
  getMetadata(): VisionProviderMetadata;
  classifyImage(
    input: VisionClassificationInput,
  ): Promise<VisionProviderRawResult>;
}
