import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClassificationService } from './classification.service';
import { ClassificationController } from './classification.controller';
import { STORAGE_PORT } from './ports/storage.port';
import { LocalStorageAdapter } from './adapters/local-storage.adapter';
import { VISION_CLASSIFIER_PORT } from './ports/vision-classifier.port';
import { OpenRouterVisionAdapter } from './adapters/openrouter-vision.adapter';
import { DemoVisionAdapter } from './adapters/demo-vision.adapter';

@Module({
  controllers: [ClassificationController],
  providers: [
    ClassificationService,
    OpenRouterVisionAdapter,
    DemoVisionAdapter,
    {
      provide: STORAGE_PORT,
      useClass: LocalStorageAdapter,
    },
    {
      provide: VISION_CLASSIFIER_PORT,
      inject: [ConfigService, OpenRouterVisionAdapter, DemoVisionAdapter],
      useFactory: (
        config: ConfigService,
        openRouterAdapter: OpenRouterVisionAdapter,
        demoAdapter: DemoVisionAdapter,
      ) => {
        const logger = new Logger('VisionClassifierFactory');
        const configuredProvider = config.get<string>('AI_PROVIDER', 'auto');
        const apiKey =
          config.get<string>('OPENROUTER_API_KEY')?.trim() ?? '';

        if (configuredProvider === 'demo') {
          logger.warn(
            'AI_PROVIDER=demo -> Using explicit DemoVisionAdapter (all results marked isDemo=true).',
          );
          return demoAdapter;
        }

        if (configuredProvider === 'openrouter' || apiKey.length > 0) {
          if (!apiKey) {
            logger.warn(
              'AI_PROVIDER=openrouter set without OPENROUTER_API_KEY; requests will fail until key is configured.',
            );
          } else {
            logger.log(
              `Live AI Vision active via OpenRouter (${config.get<string>('OPENROUTER_MODEL')})`,
            );
          }
          return openRouterAdapter;
        }

        logger.warn(
          'No OPENROUTER_API_KEY detected (AI_PROVIDER=auto) -> Falling back to explicit DemoVisionAdapter.',
        );
        return demoAdapter;
      },
    },
  ],
  exports: [ClassificationService],
})
export class ClassificationModule {}
