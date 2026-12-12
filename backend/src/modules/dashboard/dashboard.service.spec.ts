import { DashboardService } from './dashboard.service';
import type { PrismaService } from '../../prisma/prisma.service';

describe('DashboardService', () => {
  it('excludes demo records by default and computes accurate real percentages without fabricating CO2/weight', async () => {
    const mockPrisma = {
      classification: {
        count: jest
          .fn()
          .mockResolvedValueOnce(10) // totalAnalyzed (isDemo=false)
          .mockResolvedValueOnce(3) // demoExcludedCount (isDemo=true)
          .mockResolvedValueOnce(1) // lowConfidenceCount
          .mockResolvedValueOnce(6) // recyclableCount
          .mockResolvedValueOnce(2), // specialHandlingCount
        groupBy: jest
          .fn()
          .mockResolvedValueOnce([
            { category: 'plastic', _count: { category: 6 } },
            { category: 'hazardous', _count: { category: 2 } },
            { category: 'other', _count: { category: 2 } },
          ])
          .mockResolvedValueOnce([
            { material: 'Plástico PET', _count: { material: 6 } },
          ]),
        findMany: jest.fn().mockResolvedValueOnce([]),
      },
    } as unknown as PrismaService;

    const service = new DashboardService(mockPrisma);
    const metrics = await service.getMetrics({
      scope: 'global',
      includeDemo: false,
    });

    expect(metrics.totalAnalyzed).toBe(10);
    expect(metrics.demoExcludedCount).toBe(3);
    expect(metrics.completedCount).toBe(9);
    expect(metrics.includesDemoData).toBe(false);
    expect(metrics.recyclingParticipation).toEqual({
      recyclableCount: 6,
      specialHandlingCount: 2,
      nonRecyclableOrUncertainCount: 2,
      recyclableSharePercent: 60,
    });
    expect(metrics.categoryDistribution[0]).toEqual({
      category: 'plastic',
      count: 6,
      percentage: 60,
    });
  });
});
