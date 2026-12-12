import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Classification, User } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { STORAGE_PORT } from './modules/classification/ports/storage.port';
import { VISION_CLASSIFIER_PORT } from './modules/classification/ports/vision-classifier.port';
import { DemoVisionAdapter } from './modules/classification/adapters/demo-vision.adapter';

/**
 * Full HTTP REST pipeline integration test verifying CORS/prefix, DTO validation,
 * Guest JWT creation, Guest-to-Account upgrade, Multipart image upload + magic-bytes check,
 * History scoping, and Dashboard real-vs-demo filtering.
 */
describe('Ecora REST API Integration Flow', () => {
  let app: NestExpressApplication;
  let baseUrl: string;

  // Minimal valid 1x1 PNG binary
  const validPngBytes = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
    'hex',
  );

  // In-memory relational store backing PrismaService for deterministic HTTP integration testing
  const users = new Map<string, User>();
  const classifications: Classification[] = [];

  const inMemoryPrisma = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: {
      create: jest.fn(async ({ data }) => {
        const now = new Date();
        const u: User = {
          id: randomUUID(),
          email: data.email ?? null,
          passwordHash: data.passwordHash ?? null,
          displayName: data.displayName ?? null,
          isGuest: data.isGuest ?? true,
          preferredLocale: data.preferredLocale ?? 'es',
          createdAt: now,
          updatedAt: now,
        };
        users.set(u.id, u);
        return u;
      }),
      findUnique: jest.fn(async ({ where }) => {
        if (where.id) return users.get(where.id) ?? null;
        if (where.email) {
          for (const u of users.values()) {
            if (u.email === where.email) return u;
          }
        }
        return null;
      }),
      update: jest.fn(async ({ where, data }) => {
        const existing = users.get(where.id);
        if (!existing) throw new Error('User not found');
        const updated: User = {
          ...existing,
          ...data,
          updatedAt: new Date(),
        };
        users.set(updated.id, updated);
        return updated;
      }),
    },
    classification: {
      create: jest.fn(async ({ data }) => {
        const row: Classification = {
          id: randomUUID(),
          userId: data.userId,
          imageUrl: data.imageUrl,
          imageSha256: data.imageSha256,
          imageMimeType: data.imageMimeType,
          imageSizeBytes: data.imageSizeBytes,
          identifiedObject: data.identifiedObject,
          material: data.material,
          category: data.category,
          analysisStatus: data.analysisStatus,
          certaintyLevel: data.certaintyLevel,
          confidence: data.confidence ?? null,
          recyclable: data.recyclable ?? null,
          requiresSpecialHandling: Boolean(data.requiresSpecialHandling),
          disposalInstructions: data.disposalInstructions,
          reuseSuggestions: data.reuseSuggestions,
          warnings: data.warnings,
          environmentalContext: data.environmentalContext ?? null,
          providerName: data.providerName,
          modelName: data.modelName,
          latencyMs: data.latencyMs ?? 0,
          isDemo: Boolean(data.isDemo),
          rawResponseMeta: data.rawResponseMeta ?? null,
          createdAt: new Date(),
        };
        classifications.unshift(row);
        return row;
      }),
      count: jest.fn(async ({ where = {} }) => {
        return classifications.filter((c) => matchesWhere(c, where)).length;
      }),
      findMany: jest.fn(async ({ where = {}, take = 50, skip = 0 }) => {
        return classifications
          .filter((c) => matchesWhere(c, where))
          .slice(skip, skip + take);
      }),
      findFirst: jest.fn(async ({ where = {} }) => {
        return classifications.find((c) => matchesWhere(c, where)) ?? null;
      }),
      groupBy: jest.fn(async ({ by, where = {} }) => {
        const field = by[0] as 'category' | 'material';
        const filtered = classifications.filter((c) => matchesWhere(c, where));
        const counts = new Map<string, number>();
        for (const item of filtered) {
          const key = String(item[field]);
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        return Array.from(counts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([val, cnt]) => ({
            [field]: val,
            _count: { [field]: cnt },
          }));
      }),
    },
  };

  function matchesWhere(
    c: Classification,
    where: Record<string, any>,
  ): boolean {
    if (where.id && c.id !== where.id) return false;
    if (where.userId && c.userId !== where.userId) return false;
    if (typeof where.isDemo === 'boolean' && c.isDemo !== where.isDemo)
      return false;
    if (typeof where.recyclable === 'boolean' && c.recyclable !== where.recyclable)
      return false;
    if (
      typeof where.requiresSpecialHandling === 'boolean' &&
      c.requiresSpecialHandling !== where.requiresSpecialHandling
    )
      return false;
    if (where.category) {
      if (typeof where.category === 'string' && c.category !== where.category)
        return false;
      if (where.category.not && c.category === where.category.not) return false;
    }
    if (
      where.analysisStatus?.in &&
      !where.analysisStatus.in.includes(c.analysisStatus)
    ) {
      return false;
    }
    return true;
  }

  beforeAll(async () => {
    process.env.AI_PROVIDER = 'demo';
    process.env.JWT_SECRET = 'integration-test-secret-key-2026-arbiter';
    process.env.DATABASE_URL =
      'postgresql://ecora:test@localhost:5432/ecora_test';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(inMemoryPrisma)
      .overrideProvider(VISION_CLASSIFIER_PORT)
      .useClass(DemoVisionAdapter)
      .overrideProvider(STORAGE_PORT)
      .useValue({
        saveValidatedImage: jest.fn(async () => ({
          imageUrl: '/uploads/integration-test-fixture.png',
          sha256: '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff',
          sizeBytes: validPngBytes.length,
        })),
      })
      .compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());

    await app.listen(0);
    const addr = app.getHttpServer().address();
    const port = typeof addr === 'object' && addr ? addr.port : 3000;
    baseUrl = `http://127.0.0.1:${port}/api/v1`;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('completes the full user journey: status -> guest JWT -> classify -> history -> dashboard -> account claim', async () => {
    // 1. Engine status reports transparent demo mode when no API key is present
    const statusRes = await fetch(`${baseUrl}/classifications/status`);
    expect(statusRes.status).toBe(200);
    const statusBody = (await statusRes.json()) as { mode: string };
    expect(statusBody.mode).toBe('demo');

    // 2. Bootstrap guest JWT session
    const guestRes = await fetch(`${baseUrl}/auth/guest`, { method: 'POST' });
    expect(guestRes.status).toBe(201);
    const guestSession = (await guestRes.json()) as {
      accessToken: string;
      user: { id: string; isGuest: boolean };
    };
    expect(guestSession.user.isGuest).toBe(true);
    const token = guestSession.accessToken;

    // 3. Reject spoofed non-image upload via magic-bytes guard
    const spoofForm = new FormData();
    spoofForm.append(
      'image',
      new Blob(['not-an-image'], { type: 'image/png' }),
      'fake.png',
    );
    const spoofRes = await fetch(`${baseUrl}/classifications`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: spoofForm,
    });
    expect(spoofRes.status).toBe(400);

    // 4. Classify valid PNG (hazardous battery scenario)
    const validForm = new FormData();
    validForm.append(
      'image',
      new Blob([validPngBytes], { type: 'image/png' }),
      'battery.png',
    );
    validForm.append('locale', 'es');
    validForm.append('demoScenario', 'alkaline_battery');

    const classRes = await fetch(`${baseUrl}/classifications`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: validForm,
    });
    expect(classRes.status).toBe(201);
    const classBody = (await classRes.json()) as {
      id: string;
      category: string;
      requiresSpecialHandling: boolean;
      isDemo: boolean;
    };
    expect(classBody.category).toBe('hazardous');
    expect(classBody.requiresSpecialHandling).toBe(true);
    expect(classBody.isDemo).toBe(true);

    // 5. History returns the recorded classification
    const histRes = await fetch(`${baseUrl}/history`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(histRes.status).toBe(200);
    const histBody = (await histRes.json()) as { total: number; items: any[] };
    expect(histBody.total).toBe(1);
    expect(histBody.items[0].id).toBe(classBody.id);

    // 6. Dashboard excludes demo records by default (honest metrics!)
    const dashRealRes = await fetch(
      `${baseUrl}/dashboard/metrics?scope=global&includeDemo=false`,
    );
    const dashReal = (await dashRealRes.json()) as {
      totalAnalyzed: number;
      demoExcludedCount: number;
    };
    expect(dashReal.totalAnalyzed).toBe(0);
    expect(dashReal.demoExcludedCount).toBe(1);

    // And includes them only when explicitly requested
    const dashDemoRes = await fetch(
      `${baseUrl}/dashboard/metrics?scope=global&includeDemo=true`,
    );
    const dashDemo = (await dashDemoRes.json()) as {
      totalAnalyzed: number;
      includesDemoData: boolean;
    };
    expect(dashDemo.totalAnalyzed).toBe(1);
    expect(dashDemo.includesDemoData).toBe(true);

    // 7. Upgrade guest session to registered account while preserving user ID & history
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'demo.arbiter@ecora.local',
        password: 'StrongPassword2026!',
        displayName: 'Equipo Arbiter',
      }),
    });
    expect(regRes.status).toBe(201);
    const regBody = (await regRes.json()) as {
      user: { id: string; isGuest: boolean; email: string };
    };
    expect(regBody.user.id).toBe(guestSession.user.id);
    expect(regBody.user.isGuest).toBe(false);
    expect(regBody.user.email).toBe('demo.arbiter@ecora.local');
  });
});
