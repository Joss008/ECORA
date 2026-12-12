import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { detectImageMagicBytes } from '../../common/utils/magic-bytes.util';
import {
  mapClassificationToDto,
  type ClassificationResponseDto,
} from '../../common/mappers/classification.mapper';
import {
  STORAGE_PORT,
  type StoragePort,
} from './ports/storage.port';
import {
  VISION_CLASSIFIER_PORT,
  type DemoScenario,
  type SupportedLocale,
  type VisionClassifierPort,
} from './ports/vision-classifier.port';
import { normalizeVisionClassification } from './rules/classification-normalizer';

export interface EngineStatusDto {
  mode: 'live' | 'demo';
  provider: string;
  model: string;
  supportsNumericConfidence: boolean;
  maxImageSizeBytes: number;
}

@Injectable()
export class ClassificationService {
  private readonly logger = new Logger(ClassificationService.name);
  private readonly maxImageSizeBytes: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @Inject(VISION_CLASSIFIER_PORT)
    private readonly visionClassifier: VisionClassifierPort,
    @Inject(STORAGE_PORT)
    private readonly storage: StoragePort,
  ) {
    this.maxImageSizeBytes = this.configService.get<number>(
      'MAX_IMAGE_SIZE_BYTES',
      5242880,
    );
  }

  getEngineStatus(): EngineStatusDto {
    const meta = this.visionClassifier.getMetadata();
    return {
      mode: meta.mode,
      provider: meta.providerName,
      model: meta.modelName,
      supportsNumericConfidence: meta.supportsNumericConfidence,
      maxImageSizeBytes: this.maxImageSizeBytes,
    };
  }

  async classifyUploadedImage(params: {
    userId: string;
    file?: Express.Multer.File;
    locale?: SupportedLocale;
    demoScenario?: DemoScenario;
  }): Promise<ClassificationResponseDto> {
    if (!params.file || !params.file.buffer) {
      throw new BadRequestException(
        'Selecciona primero una fotografía del residuo para analizar.',
      );
    }

    const userExists = await this.prisma.user.findUnique({
      where: { id: params.userId },
      select: { id: true },
    });
    if (!userExists) {
      throw new UnauthorizedException(
        'Tu sesión se renovará automáticamente. Intenta de nuevo.',
      );
    }

    if (params.file.size <= 0) {
      throw new BadRequestException(
        'Error de imagen: el archivo está vacío. Prueba con otra fotografía.',
      );
    }

    if (params.file.size > this.maxImageSizeBytes) {
      const mb = (this.maxImageSizeBytes / (1024 * 1024)).toFixed(0);
      throw new BadRequestException(
        `La imagen es demasiado pesada (máximo ${mb} MB). Prueba con una foto más ligera.`,
      );
    }

    const signature = detectImageMagicBytes(params.file.buffer);
    if (!signature.valid || !signature.detectedMime || !signature.extension) {
      throw new BadRequestException(
        'Error de imagen: el archivo no es una fotografía válida. Prueba con una imagen JPG, PNG o WebP.',
      );
    }

    const locale: SupportedLocale = params.locale === 'en' ? 'en' : 'es';
    const providerMeta = this.visionClassifier.getMetadata();

    const rawResult = await this.visionClassifier.classifyImage({
      imageBuffer: params.file.buffer,
      mimeType: signature.detectedMime,
      locale,
      demoScenario: params.demoScenario,
    });

    let normalized;
    try {
      normalized = normalizeVisionClassification({
        rawOutput: rawResult.rawOutput,
        isDemo: rawResult.isDemo,
        supportsNumericConfidence: providerMeta.supportsNumericConfidence,
        locale,
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Formato inválido';
      this.logger.warn(`Failed to normalize AI output: ${detail}`);
      throw new UnprocessableEntityException(
        'Error de imagen: no pudimos distinguir el residuo con claridad. Prueba con una imagen más visible y bien iluminada.',
      );
    }

    const storedImage = await this.storage.saveValidatedImage({
      buffer: params.file.buffer,
      extension: signature.extension,
    });

    const created = await this.prisma.classification.create({
      data: {
        userId: params.userId,
        imageUrl: storedImage.imageUrl,
        imageSha256: storedImage.sha256,
        imageMimeType: signature.detectedMime,
        imageSizeBytes: storedImage.sizeBytes,
        identifiedObject: normalized.identifiedObject,
        material: normalized.material,
        category: normalized.category,
        analysisStatus: normalized.analysisStatus,
        certaintyLevel: normalized.certaintyLevel,
        confidence: normalized.confidence,
        recyclable: normalized.recyclable,
        requiresSpecialHandling: normalized.requiresSpecialHandling,
        disposalInstructions: normalized.disposalInstructions,
        reuseSuggestions: normalized.reuseSuggestions,
        warnings: normalized.warnings,
        environmentalContext: normalized.environmentalContext,
        providerName: rawResult.providerName.slice(0, 48),
        modelName: rawResult.modelName.slice(0, 120),
        latencyMs: rawResult.latencyMs,
        isDemo: rawResult.isDemo,
        rawResponseMeta: (rawResult.meta ?? undefined) as
          | Prisma.InputJsonValue
          | undefined,
      },
    });

    return mapClassificationToDto(created);
  }
}
