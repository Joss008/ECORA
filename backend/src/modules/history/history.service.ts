import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  mapClassificationToDto,
  type ClassificationResponseDto,
} from '../../common/mappers/classification.mapper';
import type { HistoryQueryDto } from './dto/history-query.dto';

export interface PaginatedHistoryDto {
  items: ClassificationResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class HistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async listForUser(
    userId: string,
    query: HistoryQueryDto,
  ): Promise<PaginatedHistoryDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const includeDemo = query.includeDemo !== 'false';

    const where: Prisma.ClassificationWhereInput = {
      userId,
      ...(query.category ? { category: query.category } : {}),
      ...(!includeDemo ? { isDemo: false } : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.classification.count({ where }),
      this.prisma.classification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items: rows.map(mapClassificationToDto),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getByIdForUser(
    userId: string,
    classificationId: string,
  ): Promise<ClassificationResponseDto> {
    const row = await this.prisma.classification.findFirst({
      where: { id: classificationId, userId },
    });

    if (!row) {
      throw new NotFoundException(
        'Clasificación no encontrada en tu historial.',
      );
    }

    return mapClassificationToDto(row);
  }
}
