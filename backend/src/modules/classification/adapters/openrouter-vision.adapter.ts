import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  VisionClassificationInput,
  VisionClassifierPort,
  VisionProviderMetadata,
  VisionProviderRawResult,
} from '../ports/vision-classifier.port';
import {
  buildWasteClassificationSystemPrompt,
  buildWasteClassificationUserPrompt,
} from '../prompts/waste-classification.prompt';

interface OpenRouterChatResponse {
  id?: string;
  model?: string;
  choices?: {
    message?: {
      content?: string | { type?: string; text?: string }[] | null;
    };
    finish_reason?: string;
  }[];
  usage?: Record<string, unknown>;
  error?: {
    message?: string;
    code?: number | string;
  };
}

@Injectable()
export class OpenRouterVisionAdapter implements VisionClassifierPort {
  private readonly logger = new Logger(OpenRouterVisionAdapter.name);
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly fallbackModels: string[];
  private readonly timeoutMs: number;

  constructor(private readonly configService: ConfigService) {
    this.apiKey =
      this.configService.get<string>('OPENROUTER_API_KEY')?.trim() ?? '';
    this.baseUrl = this.configService
      .get<string>('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
      .replace(/\/$/, '');
    this.model = this.configService.get<string>(
      'OPENROUTER_MODEL',
      'nvidia/nemotron-3.5-super-vl:free',
    );
    const rawFallbacks = this.configService.get<string>(
      'OPENROUTER_FALLBACK_MODELS',
      'meta/muse-ember-1.1:free,google/gemma-4-31b-it:free,google/gemma-4-26b-a4b-it:free',
    );
    this.fallbackModels = rawFallbacks
      .split(',')
      .map((m) => m.trim())
      .filter((m) => m.length > 0 && m !== this.model);
    this.timeoutMs = this.configService.get<number>(
      'AI_REQUEST_TIMEOUT_MS',
      45000,
    );
  }

  getMetadata(): VisionProviderMetadata {
    return {
      mode: 'live',
      providerName: 'openrouter',
      modelName: this.model,
      supportsNumericConfidence: false,
    };
  }

  async classifyImage(
    input: VisionClassificationInput,
  ): Promise<VisionProviderRawResult> {
    if (!this.apiKey) {
      this.logger.error('Missing OPENROUTER_API_KEY in live mode.');
      throw new ServiceUnavailableException(
        'El servicio de análisis visual no está disponible en este momento. Inténtalo más tarde.',
      );
    }

    const base64Image = input.imageBuffer.toString('base64');
    const dataUri = `data:${input.mimeType};base64,${base64Image}`;
    const candidateModels = [this.model, ...this.fallbackModels];
    const combinedPrompt = `${buildWasteClassificationSystemPrompt(input.locale)}\n\n${buildWasteClassificationUserPrompt(input.locale)}`;

    let lastStatus = 502;
    let lastDetail = '';

    for (const candidateModel of candidateModels) {
      const startedAt = Date.now();
      const isFreeModel = candidateModel.endsWith(':free');

      const requestBody: Record<string, unknown> = {
        model: candidateModel,
        temperature: 0.1,
        max_tokens: 1500,
        ...(isFreeModel ? {} : { response_format: { type: 'json_object' } }),
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: combinedPrompt,
              },
              {
                type: 'image_url',
                image_url: { url: dataUri },
              },
            ],
          },
        ],
      };

      try {
        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://ecora.local',
            'X-Title': 'Ecora Waste Classifier',
          },
          body: JSON.stringify(requestBody),
          signal: AbortSignal.timeout(this.timeoutMs),
        });

        const rawBodyText = await response.text();
        let payload: OpenRouterChatResponse | null = null;

        if (rawBodyText.trim().length > 0) {
          try {
            payload = JSON.parse(rawBodyText.trim()) as OpenRouterChatResponse;
          } catch {
            this.logger.warn(
              `Non-JSON body returned by model ${candidateModel} (HTTP ${response.status})`,
            );
          }
        }

        if (!response.ok || payload?.error) {
          const statusCode = !response.ok
            ? response.status
            : Number(payload?.error?.code) || 502;
          const upstreamMsg = payload?.error?.message ?? '';

          this.logger.warn(
            `Model ${candidateModel} failed with status ${statusCode}: ${upstreamMsg}`,
          );
          lastStatus = statusCode;
          lastDetail = upstreamMsg;

          if (statusCode === 401 || statusCode === 403) {
            throw new ServiceUnavailableException(
              'El servicio de análisis no está disponible temporalmente. Inténtalo nuevamente en unos minutos.',
            );
          }

          if (
            statusCode === 400 ||
            statusCode === 402 ||
            statusCode === 404 ||
            statusCode === 408 ||
            statusCode === 429 ||
            statusCode >= 500
          ) {
            continue;
          }

          throw new BadGatewayException(
            'Error de tráfico de red con el servicio de análisis. Por favor, vuelve a intentarlo en unos segundos.',
          );
        }

        const rawContent = payload?.choices?.[0]?.message?.content;
        let textOutput = '';
        if (typeof rawContent === 'string') {
          textOutput = rawContent;
        } else if (Array.isArray(rawContent)) {
          textOutput = rawContent
            .map((part) => (typeof part?.text === 'string' ? part.text : ''))
            .join('\n');
        }

        if (!textOutput.trim()) {
          this.logger.warn(
            `Model ${candidateModel} returned empty content; trying next fallback.`,
          );
          lastDetail = 'Respuesta vacía del modelo';
          continue;
        }

        return {
          rawOutput: textOutput,
          isDemo: false,
          providerName: 'openrouter',
          modelName: (payload?.model || candidateModel).slice(0, 120),
          latencyMs: Date.now() - startedAt,
          meta: {
            id: payload?.id ?? null,
            requestedModel: candidateModel,
            usage: payload?.usage ?? null,
          },
        };
      } catch (err) {
        if (
          err instanceof ServiceUnavailableException ||
          err instanceof BadGatewayException
        ) {
          throw err;
        }
        const msg = err instanceof Error ? err.message : 'Stream/network error';
        this.logger.warn(
          `Exception during OpenRouter call on ${candidateModel}: ${msg}`,
        );
        lastStatus = 503;
        lastDetail = msg;
        continue;
      }
    }

    if (lastStatus === 402) {
      throw new ServiceUnavailableException(
        'El servicio de análisis alcanzó su límite temporal de uso. Inténtalo nuevamente más tarde.',
      );
    }
    if (lastStatus === 429) {
      throw new ServiceUnavailableException(
        'Hay mucho tráfico de red en este momento. Espera unos segundos y vuelve a intentarlo.',
      );
    }

    this.logger.error(
      `All vision models failed. Last status=${lastStatus}, detail=${lastDetail}`,
    );
    throw new ServiceUnavailableException(
      'Error de tráfico de red o servicio ocupado. Por favor, espera unos segundos y vuelve a intentarlo.',
    );
  }
}
