import {
  Body,
  Controller,
  Get,
  Post,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { memoryStorage } from 'multer';
import {
  ClassificationService,
  type EngineStatusDto,
} from './classification.service';
import { ClassifyWasteDto } from './dto/classify-waste.dto';
import {
  JwtAuthGuard,
  type JwtPayloadUser,
} from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { ClassificationResponseDto } from '../../common/mappers/classification.mapper';

@Controller('classifications')
export class ClassificationController {
  constructor(private readonly classificationService: ClassificationService) {}

  @Get('status')
  getStatus(): EngineStatusDto {
    return this.classificationService.getEngineStatus();
  }

  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 }, // Hard cap; exact MAX_IMAGE_SIZE_BYTES checked in service
    }),
  )
  @Post()
  async classify(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: ClassifyWasteDto,
    @CurrentUser() user?: JwtPayloadUser,
  ): Promise<ClassificationResponseDto> {
    if (!user?.sub) {
      throw new UnauthorizedException('Sesión no válida.');
    }

    return this.classificationService.classifyUploadedImage({
      userId: user.sub,
      file,
      locale: dto.locale,
      demoScenario: dto.demoScenario,
    });
  }
}
