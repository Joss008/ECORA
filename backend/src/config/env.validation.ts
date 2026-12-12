import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  FRONTEND_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters long'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  MAX_IMAGE_SIZE_BYTES: z.coerce
    .number()
    .int()
    .min(102400)
    .max(20971520)
    .default(5242880),
  AI_PROVIDER: z.enum(['auto', 'openrouter', 'demo']).default('auto'),
  OPENROUTER_API_KEY: z.string().optional().default(''),
  OPENROUTER_BASE_URL: z
    .string()
    .url()
    .default('https://openrouter.ai/api/v1'),
  OPENROUTER_MODEL: z.string().default('nvidia/nemotron-3.5-super-vl:free'),
  OPENROUTER_FALLBACK_MODELS: z
    .string()
    .optional()
    .default(
      'meta/muse-ember-1.1:free,google/gemma-4-31b-it:free,google/gemma-4-26b-a4b-it:free',
    ),
  AI_REQUEST_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(3000)
    .max(60000)
    .default(45000),
});

export type ValidatedEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): ValidatedEnv {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return parsed.data;
}
