import { Injectable } from '@nestjs/common';
import type { Prisma, WasteCategory } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  mapClassificationToDto,
  type ClassificationResponseDto,
} from '../../common/mappers/classification.mapper';

export interface DashboardMetricsDto {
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
  categoryDistribution: {
    category: WasteCategory;
    count: number;
    percentage: number;
  }[];
  topMaterials: {
    material: string;
    count: number;
  }[];
  recentActivity: ClassificationResponseDto[];
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getMetrics(params: {
    scope: 'global' | 'personal';
    userId?: string;
    includeDemo: boolean;
  }): Promise<DashboardMetricsDto> {
    const scopeFilter: Prisma.ClassificationWhereInput =
      params.scope === 'personal' && params.userId
        ? { userId: params.userId }
        : {};

    const activeWhere: Prisma.ClassificationWhereInput = {
      ...scopeFilter,
      ...(params.includeDemo ? {} : { isDemo: false }),
    };

    const [
      totalAnalyzed,
      demoExcludedCount,
      lowConfidenceCount,
      recyclableCount,
      specialHandlingCount,
      categoryGroups,
      materialGroups,
      recentRows,
    ] = await Promise.all([
      this.prisma.classification.count({ where: activeWhere }),
      params.includeDemo
        ? Promise.resolve(0)
        : this.prisma.classification.count({
            where: { ...scopeFilter, isDemo: true },
          }),
      this.prisma.classification.count({
        where: {
          ...activeWhere,
          analysisStatus: { in: ['low_confidence', 'unidentified'] },
        },
      }),
      this.prisma.classification.count({
        where: {
          ...activeWhere,
          recyclable: true,
          requiresSpecialHandling: false,
        },
      }),
      this.prisma.classification.count({
        where: {
          ...activeWhere,
          requiresSpecialHandling: true,
        },
      }),
      this.prisma.classification.groupBy({
        by: ['category'],
        where: activeWhere,
        _count: { category: true },
        orderBy: { _count: { category: 'desc' } },
      }),
      this.prisma.classification.groupBy({
        by: ['material'],
        where: {
          ...activeWhere,
          category: { not: 'unidentified' },
        },
        _count: { material: true },
        orderBy: { _count: { material: 'desc' } },
        take: 6,
      }),
      this.prisma.classification.findMany({
        where: activeWhere,
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
    ]);

    const completedCount = Math.max(0, totalAnalyzed - lowConfidenceCount);
    const nonRecyclableOrUncertainCount = Math.max(
      0,
      totalAnalyzed - recyclableCount - specialHandlingCount,
    );

    const recyclableSharePercent =
      totalAnalyzed > 0
        ? Number(((recyclableCount / totalAnalyzed) * 100).toFixed(1))
        : 0;

    const categoryDistribution = categoryGroups.map((g) => ({
      category: g.category,
      count: g._count.category,
      percentage:
        totalAnalyzed > 0
          ? Number(((g._count.category / totalAnalyzed) * 100).toFixed(1))
          : 0,
    }));

    const topMaterials = materialGroups.map((m) => ({
      material: m.material,
      count: m._count.material,
    }));

    return {
      totalAnalyzed,
      completedCount,
      lowConfidenceCount,
      demoExcludedCount,
      includesDemoData: params.includeDemo,
      recyclingParticipation: {
        recyclableCount,
        specialHandlingCount,
        nonRecyclableOrUncertainCount,
        recyclableSharePercent,
      },
      categoryDistribution,
      topMaterials,
      recentActivity: recentRows.map(mapClassificationToDto),
    };
  }
}
